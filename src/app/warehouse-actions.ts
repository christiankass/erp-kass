"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getActiveCompanyId } from "@/lib/session"


// Licence expirée = actions bloquées côté serveur
const getSessionCompanyId = getActiveCompanyId

export async function getInventoryLocations() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.location.findMany({
    where: { companyId },
    orderBy: { name: 'asc' }
  })
}

export async function getProductsForWarehouse() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.product.findMany({
    where: { companyId },
    orderBy: { name: 'asc' }
  })
}

export async function getStocks() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.stock.findMany({
    where: { location: { companyId } },
    include: { product: true, location: true },
    orderBy: { product: { name: 'asc' } }
  })
}

export async function receiveStock(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) throw new Error("Non autorisé")

  const productId = formData.get('productId') as string
  const locationId = formData.get('locationId') as string
  const quantity = parseInt(formData.get('quantity') as string)
  const batchNumber = formData.get('batchNumber') as string || null

  if (!productId || !locationId || isNaN(quantity) || quantity <= 0) {
    throw new Error("Données invalides")
  }

  // Le produit et les emplacements doivent appartenir à l'entreprise connectée
  const [ownedProduct, ownedLocations] = await Promise.all([
    prisma.product.findFirst({ where: { id: productId, companyId }, select: { id: true } }),
    prisma.location.count({ where: { id: { in: [locationId] }, companyId } })
  ])
  if (!ownedProduct || ownedLocations !== new Set([locationId]).size) {
    throw new Error("Produit ou emplacement introuvable")
  }

  await prisma.$transaction(async (tx) => {
    // 1. Upsert Stock record for this location
    const existingStock = await tx.stock.findFirst({
      where: { productId, locationId, batchNumber }
    })

    if (existingStock) {
      await tx.stock.update({
        where: { id: existingStock.id },
        data: { quantity: { increment: quantity } }
      })
    } else {
      await tx.stock.create({
        data: { productId, locationId, batchNumber, quantity }
      })
    }

    // 2. Increment global product stock
    await tx.product.update({
      where: { id: productId },
      data: { stock: { increment: quantity } }
    })

    // 3. Create Inventory Transaction
    await tx.inventoryTransaction.create({
      data: {
        productId,
        quantity, // Positive for in
        type: 'PURCHASE',
        toLocationId: locationId,
        batchNumber,
        description: 'Réception de stock'
      }
    })
  })

  revalidatePath('/warehouse/stocks')
}

export async function transferStock(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) throw new Error("Non autorisé")

  const productId = formData.get('productId') as string
  const fromLocationId = formData.get('fromLocationId') as string
  const toLocationId = formData.get('toLocationId') as string
  const quantity = parseInt(formData.get('quantity') as string)

  if (!productId || !fromLocationId || !toLocationId || isNaN(quantity) || quantity <= 0) {
    throw new Error("Données invalides")
  }

  if (fromLocationId === toLocationId) {
    throw new Error("L'emplacement de départ et d'arrivée doivent être différents")
  }

  // Le produit et les emplacements doivent appartenir à l'entreprise connectée
  const [ownedProduct, ownedLocations] = await Promise.all([
    prisma.product.findFirst({ where: { id: productId, companyId }, select: { id: true } }),
    prisma.location.count({ where: { id: { in: [fromLocationId, toLocationId] }, companyId } })
  ])
  if (!ownedProduct || ownedLocations !== new Set([fromLocationId, toLocationId]).size) {
    throw new Error("Produit ou emplacement introuvable")
  }

  await prisma.$transaction(async (tx) => {
    // 1. Check and decrement source stock
    const sourceStock = await tx.stock.findFirst({
      where: { productId, locationId: fromLocationId },
      orderBy: { quantity: 'desc' }
    })

    if (!sourceStock || sourceStock.quantity < quantity) {
      throw new Error("Stock insuffisant dans l'emplacement de départ")
    }

    await tx.stock.update({
      where: { id: sourceStock.id },
      data: { quantity: { decrement: quantity } }
    })

    // 2. Increment destination stock
    const destStock = await tx.stock.findFirst({
      where: { productId, locationId: toLocationId, batchNumber: sourceStock.batchNumber }
    })

    if (destStock) {
      await tx.stock.update({
        where: { id: destStock.id },
        data: { quantity: { increment: quantity } }
      })
    } else {
      await tx.stock.create({
        data: { 
          productId, 
          locationId: toLocationId, 
          batchNumber: sourceStock.batchNumber, 
          expirationDate: sourceStock.expirationDate,
          quantity 
        }
      })
    }

    // Note: Global product stock remains unchanged during a transfer

    // 3. Create Inventory Transaction
    await tx.inventoryTransaction.create({
      data: {
        productId,
        quantity, // Positive convention for transfer qty
        type: 'TRANSFER',
        fromLocationId,
        toLocationId,
        batchNumber: sourceStock.batchNumber,
        description: 'Transfert de stock interne'
      }
    })
  })

  revalidatePath('/warehouse/transfers')
  revalidatePath('/warehouse/stocks')
}
