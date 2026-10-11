"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { safeUploadName } from "@/lib/uploads"
import { getSessionCompanyId } from "./actions"
import { promises as fs } from 'fs'
import path from 'path'

// ==========================================
// MÉDICAMENTS (PRODUCTS)
// ==========================================

export async function getMedications() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []

  return await prisma.product.findMany({
    where: { companyId, type: 'MEDICINE' },
    include: {
      stocks: {
        include: { location: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  })
}

export async function createMedication(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) throw new Error("Non authentifié")

  const name = formData.get('name') as string
  const genericName = formData.get('genericName') as string
  const therapeuticFamily = formData.get('therapeuticFamily') as string
  const form = formData.get('form') as string
  const dosage = formData.get('dosage') as string
  const manufacturer = formData.get('manufacturer') as string
  const price = parseFloat(formData.get('price') as string)
  const minStock = parseInt(formData.get('minStock') as string) || 0

  if (!name || isNaN(price)) throw new Error("Nom et prix sont requis")

  await prisma.product.create({
    data: {
      name,
      genericName,
      therapeuticFamily,
      form,
      dosage,
      manufacturer,
      price,
      minStock,
      type: 'MEDICINE',
      companyId
    }
  })

  revalidatePath('/pharmacy/products')
}

// ==========================================
// PATIENTS (CUSTOMERS)
// ==========================================

export async function getPatients() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []

  return await prisma.customer.findMany({
    where: { companyId },
    orderBy: { createdAt: 'desc' }
  })
}

export async function createPatient(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) throw new Error("Non authentifié")

  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string
  const gender = formData.get('gender') as string
  const birthDateStr = formData.get('birthDate') as string
  const allergies = formData.get('allergies') as string
  const chronicDiseases = formData.get('chronicDiseases') as string

  if (!name) throw new Error("Le nom est requis")

  await prisma.customer.create({
    data: {
      name,
      email,
      phone,
      gender,
      birthDate: birthDateStr ? new Date(birthDateStr) : null,
      allergies,
      chronicDiseases,
      companyId
    }
  })

  revalidatePath('/pharmacy/patients')
}

// ==========================================
// ORDONNANCES (PRESCRIPTIONS)
// ==========================================

export async function getPrescriptions() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []

  return await prisma.prescription.findMany({
    where: { companyId },
    include: { customer: true },
    orderBy: { createdAt: 'desc' }
  })
}

export async function createPrescription(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) throw new Error("Non authentifié")

  const customerId = formData.get('customerId') as string
  const doctorName = formData.get('doctorName') as string
  const notes = formData.get('notes') as string
  const file = formData.get('file') as File | null

  if (!customerId) throw new Error("Patient requis")
  const customer = await prisma.customer.findFirst({ where: { id: customerId, companyId } })
  if (!customer) throw new Error("Patient introuvable")

  let fileUrl = null
  if (file && file.size > 0) {
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'prescriptions')
    try {
      await fs.access(uploadDir)
    } catch {
      await fs.mkdir(uploadDir, { recursive: true })
    }

    const uniqueName = `${Date.now()}-${safeUploadName(file.name)}`
    const filePath = path.join(uploadDir, uniqueName)
    
    await fs.writeFile(filePath, buffer)
    fileUrl = `/uploads/prescriptions/${uniqueName}`
  }

  await prisma.prescription.create({
    data: {
      customerId,
      doctorName,
      notes,
      fileUrl,
      companyId
    }
  })

  revalidatePath('/pharmacy/patients')
  revalidatePath('/pharmacy/patients/[id]/prescriptions')
}

// ==========================================
// STOCKS PHARMACIE
// ==========================================

export async function getPharmacyStocks() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []

  return await prisma.stock.findMany({
    where: { 
      product: { companyId }
    },
    include: {
      product: true,
      location: true
    },
    orderBy: { expirationDate: 'asc' }
  })
}

// ==========================================
// CAISSE (POS)
// ==========================================

export async function processPosSale(cart: { productId: string, quantity: number, unitPrice: number }[], paymentMethod: string, customerId?: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) throw new Error("Non authentifié")
  if (cart.length === 0) throw new Error("Panier vide")

  const total = cart.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0)

  // Transaction : 1. Créer facture 2. Lignes 3. Déduire stock (simplifié : on déduit le premier stock disponible)
  const createdInvoice = await prisma.$transaction(async (tx) => {
    // 1. Facture
    const invoice = await tx.invoice.create({
      data: {
        reference: `POS-PHARM-${Date.now()}`,
        customerId: customerId || null,
        total,
        status: 'PAID',
        source: 'POS',
        paymentMethod,
        companyId,
        lines: {
          create: cart.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice
          }))
        }
      }
    })

    // 2. Déduire stock
    for (const item of cart) {
      // Trouver un stock pour ce produit
      const stock = await tx.stock.findFirst({
        where: { productId: item.productId, quantity: { gte: item.quantity } },
        orderBy: { expirationDate: 'asc' } // On déduit le lot qui expire le plus tôt (FEFO)
      })

      if (stock) {
        await tx.stock.update({
          where: { id: stock.id },
          data: { quantity: stock.quantity - item.quantity }
        })

        // Log transaction
        await tx.inventoryTransaction.create({
          data: {
            productId: item.productId,
            quantity: -item.quantity,
            type: 'SALE',
            fromLocationId: stock.locationId,
            description: `Vente caisse #${invoice.reference}`
          }
        })
      } else {
        // Optionnel: autoriser stock négatif ou lever une erreur
        // throw new Error(`Stock insuffisant pour le produit ID: ${item.productId}`)
      }
    }
    return invoice
  })

  revalidatePath('/pharmacy/pos')
  revalidatePath('/pharmacy/dashboard')
  revalidatePath('/pharmacy/stocks')

  return createdInvoice
}
