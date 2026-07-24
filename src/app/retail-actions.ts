"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

async function getSessionCompanyId() {
  const session = await getServerSession(authOptions)
  return (session?.user as any)?.companyId as string | undefined
}

export async function getRetailProducts() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []

  // Boutique gère uniquement GOODS et SERVICE, pas de médicaments (MEDICINE)
  return await prisma.product.findMany({
    where: { 
      companyId,
      type: { in: ['GOODS', 'SERVICE'] }
    },
    include: {
      category: true,
      stocks: true
    },
    orderBy: { name: 'asc' }
  })
}

export async function createRetailProduct(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) throw new Error("Non autorisé")

  const name = formData.get('name') as string
  const reference = formData.get('reference') as string
  const description = formData.get('description') as string
  const categoryId = formData.get('categoryId') as string || null
  const price = parseFloat(formData.get('price') as string)
  const costPrice = parseFloat(formData.get('costPrice') as string)
  const barcode = formData.get('barcode') as string
  const type = formData.get('type') as string || 'GOODS' // GOODS or SERVICE
  const taxRate = parseFloat(formData.get('taxRate') as string) || 20
  const minStock = parseInt(formData.get('minStock') as string) || 0

  if (!name || isNaN(price)) {
    throw new Error("Le nom et le prix sont obligatoires")
  }

  await prisma.product.create({
    data: {
      name,
      reference,
      description,
      categoryId,
      price,
      costPrice: isNaN(costPrice) ? 0 : costPrice,
      barcode,
      type,
      taxRate,
      minStock,
      companyId
    }
  })

  revalidatePath('/retail/products')
  revalidatePath('/retail/pos')
}

export async function getRetailDashboardMetrics() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return null

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Ventes du jour (Factures PAYÉES aujourd'hui par la caisse retail)
  const todaysInvoices = await prisma.invoice.findMany({
    where: {
      companyId,
      status: 'PAID',
      createdAt: { gte: today }
    }
  })

  const dailyRevenue = todaysInvoices.reduce((sum, inv) => sum + inv.total, 0)

  // Produits en rupture (uniquement GOODS et SERVICE)
  const lowStockProducts = await prisma.product.count({
    where: {
      companyId,
      type: { in: ['GOODS', 'SERVICE'] },
      stock: { lte: 0 }
    }
  })

  // Meilleurs produits (à faire via les lignes de facture dans une implémentation plus poussée)
  const totalProducts = await prisma.product.count({
     where: { companyId, type: { in: ['GOODS', 'SERVICE'] } }
  })

  return {
    dailyRevenue,
    invoiceCount: todaysInvoices.length,
    lowStockProducts,
    totalProducts
  }
}

export async function processRetailSale(cart: any[], paymentMethod: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return { success: false, message: "Non autorisé" }

  if (cart.length === 0) return { success: false, message: "Panier vide" }

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  
  try {
    const result = await prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.create({
        data: {
          reference: `TICKET-${Date.now().toString().slice(-6)}`,
          companyId,
          total,
          status: 'PAID',
          issueDate: new Date(),
          dueDate: new Date(),
          items: {
            create: cart.map(item => ({
              productId: item.id,
              quantity: item.quantity,
              unitPrice: item.price,
              total: item.price * item.quantity
            }))
          }
        }
      })

      // Décrémenter les stocks
      for (const item of cart) {
        // Find a STORE or DEPOT location with stock
        const stocks = await tx.stock.findMany({
          where: { productId: item.id, location: { type: { in: ['STORE', 'DEPOT'] } } },
          orderBy: { quantity: 'desc' }
        })

        let remainingToDeduct = item.quantity
        for (const stock of stocks) {
          if (remainingToDeduct <= 0) break
          const deduct = Math.min(stock.quantity, remainingToDeduct)
          await tx.stock.update({
            where: { id: stock.id },
            data: { quantity: { decrement: deduct } }
          })
          remainingToDeduct -= deduct
        }

        // MAJ stock global
        await tx.product.update({
          where: { id: item.id },
          data: { stock: { decrement: item.quantity } }
        })
      }

      return invoice
    })

    revalidatePath('/retail/dashboard')
    revalidatePath('/retail/stocks')
    return { success: true, invoiceId: result.id, reference: result.reference }
  } catch (error) {
    console.error("Erreur d'encaissement:", error)
    return { success: false, message: "Erreur lors de l'encaissement" }
  }
}
