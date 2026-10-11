"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { generateReference } from "@/lib/reference"

async function getSessionCompanyId() {
  const session = await getServerSession(authOptions)
  return (session?.user as any)?.companyId as string | undefined
}

export async function getPosProducts() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.product.findMany({
    where: { companyId },
    include: { category: true },
    orderBy: { name: 'asc' }
  })
}

type CartItem = {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export async function processPosSale(cartItems: CartItem[], paymentMethod: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId || !Array.isArray(cartItems) || cartItems.length === 0) return { success: false, message: "Panier vide ou session invalide" }

  if (cartItems.some(item => !item.productId || !Number.isInteger(item.quantity) || item.quantity <= 0)) {
    return { success: false, message: "Panier invalide" }
  }

  // Les prix viennent de la base (jamais du navigateur) et les produits doivent appartenir à l'entreprise
  const dbProducts = await prisma.product.findMany({
    where: { id: { in: cartItems.map(item => item.productId) }, companyId }
  })
  if (cartItems.some(item => !dbProducts.find(p => p.id === item.productId))) {
    return { success: false, message: "Produit introuvable" }
  }
  cartItems = cartItems.map(item => ({
    productId: item.productId,
    quantity: item.quantity,
    unitPrice: dbProducts.find(p => p.id === item.productId)!.price
  }))

  let total = 0
  for (const item of cartItems) {
    total += item.quantity * item.unitPrice
  }

  // Générer une référence de ticket unique
  const ref = generateReference('TK')

  try {
    // Transaction Prisma pour s'assurer que tout se crée en même temps
    const invoice = await prisma.$transaction(async (tx) => {
      
      // 1. Créer la facture (Ticket de caisse)
      const newInvoice = await tx.invoice.create({
        data: {
          reference: ref,
          total,
          status: 'PAID',
          source: 'POS',
          paymentMethod,
          companyId,
          lines: {
            create: cartItems.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice
            }))
          }
        }
      })

      // 2. Déduire le stock et créer les transactions d'inventaire (uniquement pour les biens matériels)
      // On récupère d'abord les infos des produits pour connaître leur type
      const productIds = cartItems.map(item => item.productId)
      const productsInDB = await tx.product.findMany({
        where: { id: { in: productIds } }
      })

      for (const item of cartItems) {
        const product = productsInDB.find(p => p.id === item.productId)
        
        // On déduit le stock pour tout bien physique (GOODS, MEDICINE...), pas pour les services
        if (product && product.type !== 'SERVICE') {
          
          // ---- ALGORITHME FEFO (First Expired, First Out) ----
          let remainingToDeduct = item.quantity;
          
          const availableStocks = await tx.stock.findMany({
            where: { productId: item.productId, quantity: { gt: 0 } },
            orderBy: { expirationDate: 'asc' } // Les plus proches de la péremption en premier
          });

          for (const stockRecord of availableStocks) {
            if (remainingToDeduct <= 0) break;

            const quantityToDeduct = Math.min(stockRecord.quantity, remainingToDeduct);
            
            await tx.stock.update({
              where: { id: stockRecord.id },
              data: { quantity: { decrement: quantityToDeduct } }
            });

            // Créer une transaction d'inventaire spécifique à ce lot
            await tx.inventoryTransaction.create({
              data: {
                productId: item.productId,
                quantity: -quantityToDeduct, // Sortie de stock
                type: 'SALE',
                description: `Vente POS (Ticket ${ref})`,
                batchNumber: stockRecord.batchNumber,
                fromLocationId: stockRecord.locationId
              }
            });

            remainingToDeduct -= quantityToDeduct;
          }

          // Déduire le stock global sur la table Produit (rétrocompatibilité globale)
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } }
          })
        }
      }

      // 3. Écriture Comptable Automatique (Journal de Ventes & Caisse)
      // Récupérer ou créer les comptes par défaut
      const getOrCreateAccount = async (code: string, name: string, type: string) => {
        let acc = await tx.account.findFirst({ where: { code, companyId } })
        if (!acc) {
          acc = await tx.account.create({ data: { code, name, type, companyId } })
        }
        return acc.id
      }

      const cashAccountId = await getOrCreateAccount(paymentMethod === 'CASH' ? '531' : '512', paymentMethod === 'CASH' ? 'Caisse' : 'Banque', 'ASSET')
      const salesAccountId = await getOrCreateAccount('701', 'Ventes de marchandises', 'REVENUE')

      await tx.journalEntry.create({
        data: {
          reference: ref,
          description: `Vente au comptoir ${ref} (${paymentMethod})`,
          date: new Date(),
          companyId,
          lines: {
            create: [
              { accountId: cashAccountId, debit: total, credit: 0 },
              { accountId: salesAccountId, debit: 0, credit: total }
            ]
          }
        }
      })

      return newInvoice
    })

    revalidatePath('/retail/pos')
    revalidatePath('/retail/stocks')
    revalidatePath('/retail/dashboard')
    revalidatePath('/pharmacy/pos')
    revalidatePath('/pharmacy/stocks')
    revalidatePath('/pharmacy/dashboard')
    revalidatePath('/finance/invoices')
    revalidatePath('/inventory/transactions')

    return { success: true, invoiceId: invoice.id, reference: invoice.reference, total: invoice.total, createdAt: invoice.createdAt.toISOString() }

  } catch (error: any) {
    console.error("Erreur POS:", error)
    return { success: false, message: "Erreur lors de l'enregistrement de la vente." }
  }
}
