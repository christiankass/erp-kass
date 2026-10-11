"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getActiveCompanyId } from "@/lib/session"

// Licence expirée = actions bloquées côté serveur
const getSessionCompanyId = getActiveCompanyId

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
      categoryId,
      price,
      barcode,
      type,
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
