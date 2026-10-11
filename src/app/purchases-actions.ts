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

// ─── Fournisseurs ─────────────────────────────────────────────────────────────

export async function getSuppliers() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.supplier.findMany({ where: { companyId } })
}

export async function createSupplier(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string
  if (!name) return

  await prisma.supplier.create({ data: { name, email, phone, companyId } })
  revalidatePath('/purchases/suppliers')
}

// ─── Bons de commande ─────────────────────────────────────────────────────────

export async function getPurchaseOrders() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.purchaseOrder.findMany({
    where: { companyId },
    include: { supplier: true, lines: true },
    orderBy: { createdAt: 'desc' }
  })
}

export async function updatePurchaseOrderStatus(id: string, status: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return
  await prisma.purchaseOrder.updateMany({ where: { id, companyId }, data: { status } })
  revalidatePath('/purchases/orders')
}

export async function createDraftPurchaseOrder(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const supplierId = formData.get('supplierId') as string
  if (!supplierId) return

  // Vérifie que le fournisseur appartient bien à cette entreprise
  const supplier = await prisma.supplier.findFirst({ where: { id: supplierId, companyId } })
  if (!supplier) return

  await prisma.purchaseOrder.create({
    data: {
      reference: generateReference('BC'),
      supplierId: supplier.id,
      total: 0,
      status: 'DRAFT',
      companyId
    }
  })
  revalidatePath('/purchases/orders')
}

// ─── Inventaire ───────────────────────────────────────────────────────────────

export async function getInventoryTransactions() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.inventoryTransaction.findMany({
    where: { product: { companyId } },
    include: { product: true },
    orderBy: { createdAt: 'desc' }
  })
}

export async function createInventoryTransaction(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const productId = formData.get('productId') as string
  const quantity = parseInt(formData.get('quantity') as string)
  const type = formData.get('type') as string
  const description = formData.get('description') as string

  if (!productId || isNaN(quantity)) return

  // Vérifie que le produit appartient bien à cette entreprise
  const product = await prisma.product.findFirst({ where: { id: productId, companyId } })
  if (!product) return

  await prisma.inventoryTransaction.create({
    data: { productId, quantity, type, description }
  })

  // Met à jour le stock réel
  await prisma.product.update({
    where: { id: productId },
    data: { stock: { increment: quantity } }
  })

  revalidatePath('/inventory/transactions')
  revalidatePath('/sales/products')
}
