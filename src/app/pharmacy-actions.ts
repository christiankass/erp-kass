"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { savePrescriptionFile } from "@/lib/uploads"
import { getActiveCompanyId as getSessionCompanyId } from "@/lib/session"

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
    fileUrl = await savePrescriptionFile(file)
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
