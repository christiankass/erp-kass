"use server"

import { prisma } from "@/lib/db"
import type { Prisma } from "@prisma/client"
import { revalidatePath } from "next/cache"
import { getActiveCompanyId } from "@/lib/session"

// Licence expirée = actions bloquées côté serveur
const getSessionCompanyId = getActiveCompanyId

// ─── Lieux de stockage (Locations) ────────────────────────────────────────────

export async function getLocations() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.location.findMany({
    where: { companyId },
    orderBy: { createdAt: 'asc' }
  })
}

export async function createLocation(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const name = formData.get('name') as string
  const type = formData.get('type') as string
  const address = formData.get('address') as string

  if (!name || !type) return

  await prisma.location.create({
    data: { name, type, address, companyId }
  })
  
  revalidatePath('/inventory/locations')
}

export async function deleteLocation(id: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  await prisma.location.deleteMany({
    where: { id, companyId }
  })
  
  revalidatePath('/inventory/locations')
}

// ─── Stocks ───────────────────────────────────────────────────────────────────

export async function getStocks(locationId?: string, productType?: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []

  const whereClause: Prisma.StockWhereInput = { location: { companyId } }
  if (locationId) {
    whereClause.locationId = locationId
  }
  if (productType) {
    whereClause.product = { type: productType }
  }

  return await prisma.stock.findMany({
    where: whereClause,
    include: { 
      product: true,
      location: true 
    },
    orderBy: { product: { name: 'asc' } }
  })
}

export async function transferStock(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) throw new Error("Non autorisé")

  const productId = formData.get('productId') as string
  const fromLocationId = formData.get('fromLocationId') as string // Can be empty if it's an initial stock entry
  const toLocationId = formData.get('toLocationId') as string
  const quantity = parseInt(formData.get('quantity') as string)
  const batchNumber = formData.get('batchNumber') as string || null
  const expirationDateStr = formData.get('expirationDate') as string
  const expirationDate = expirationDateStr ? new Date(expirationDateStr) : null
  const notes = formData.get('notes') as string

  if (!productId || !toLocationId || isNaN(quantity) || quantity <= 0) {
    throw new Error("Données invalides")
  }

  // Le produit et les emplacements doivent appartenir à l'entreprise connectée
  const [ownedProduct, ownedLocations] = await Promise.all([
    prisma.product.findFirst({ where: { id: productId, companyId }, select: { id: true } }),
    prisma.location.count({ where: { id: { in: [toLocationId, fromLocationId].filter(Boolean) }, companyId } })
  ])
  if (!ownedProduct || ownedLocations !== new Set([toLocationId, fromLocationId].filter(Boolean)).size) {
    throw new Error("Produit ou emplacement introuvable")
  }

  try {
    await prisma.$transaction(async (tx) => {
      // 1. Remove from source location if provided
      if (fromLocationId) {
        const sourceStock = await tx.stock.findFirst({
          where: { productId, locationId: fromLocationId, batchNumber }
        })
        
        if (!sourceStock || sourceStock.quantity < quantity) {
          throw new Error("Stock insuffisant à l'emplacement source pour ce lot")
        }

        await tx.stock.update({
          where: { id: sourceStock.id },
          data: { quantity: { decrement: quantity } }
        })
      }

      // 2. Add to destination location
      const destStock = await tx.stock.findFirst({
        where: { productId, locationId: toLocationId, batchNumber }
      })

      if (destStock) {
        await tx.stock.update({
          where: { id: destStock.id },
          data: { quantity: { increment: quantity }, expirationDate: expirationDate || destStock.expirationDate }
        })
      } else {
        await tx.stock.create({
          data: {
            productId,
            locationId: toLocationId,
            quantity,
            batchNumber,
            expirationDate
          }
        })
      }

      // 3. Record transaction
      await tx.inventoryTransaction.create({
        data: {
          productId,
          quantity,
          type: fromLocationId ? 'TRANSFER' : 'ADJUSTMENT',
          fromLocationId: fromLocationId || null,
          toLocationId,
          batchNumber,
          description: notes || (fromLocationId ? 'Transfert de stock' : 'Entrée de stock initiale')
        }
      })
      
      // 4. Update Global Product Stock Cache (Sum of all locations)
      const allStocks = await tx.stock.aggregate({
        where: { productId },
        _sum: { quantity: true }
      })
      
      await tx.product.update({
        where: { id: productId },
        data: { stock: allStocks._sum.quantity || 0 }
      })
    })

    revalidatePath('/warehouse/stocks')
    revalidatePath('/warehouse/transfers')
    revalidatePath('/pharmacy/transfers')
    revalidatePath('/pharmacy/products')
    revalidatePath('/retail/products')
  } catch (err) {
    console.error(err)
    throw new Error((err as Error).message || "Erreur lors du transfert")
  }
}
