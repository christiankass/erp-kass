"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { safeUploadName } from "@/lib/uploads"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { generateReference } from "@/lib/reference"


async function getSessionCompanyId() {
  const session = await getServerSession(authOptions)
  return (session?.user as any)?.companyId
}

// --- CRM : Prospects (Leads) ---
export async function getLeads() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.lead.findMany({ where: { companyId } })
}

export async function createLead(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const name = formData.get('name') as string
  const companyName = formData.get('companyName') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string
  
  if (!name) return

  await prisma.lead.create({
    data: { name, companyName, email, phone, companyId }
  })
  revalidatePath('/crm/leads')
}

export async function convertLeadToCustomer(leadId: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const lead = await prisma.lead.findFirst({ where: { id: leadId, companyId } })
  if (!lead) return

  // Create customer
  await prisma.customer.create({
    data: {
      name: lead.companyName || lead.name,
      email: lead.email,
      phone: lead.phone,
      companyId
    }
  })

  // Update lead status
  await prisma.lead.update({
    where: { id: leadId },
    data: { status: 'QUALIFIED' }
  })

  revalidatePath('/crm/leads')
  revalidatePath('/crm/customers')
}

// --- CRM : Clients (Customers) ---
export async function getCustomers() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.customer.findMany({ where: { companyId } })
}

// --- VENTES : Produits ---
export async function getProducts() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.product.findMany({
    where: { companyId },
    include: { category: true }
  })
}

export async function createProduct(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const name = formData.get('name') as string
  const reference = formData.get('reference') as string
  const type = formData.get('type') as string || 'GOODS'
  const price = parseFloat(formData.get('price') as string)
  const stock = parseInt(formData.get('stock') as string)
  
  // Pharmacy fields
  const genericName = formData.get('genericName') as string || null
  const therapeuticFamily = formData.get('therapeuticFamily') as string || null
  const form = formData.get('form') as string || null
  const dosage = formData.get('dosage') as string || null
  const minStock = parseInt(formData.get('minStock') as string)

  if (!name) return

  await prisma.product.create({
    data: { 
      name, reference, type, 
      price: isNaN(price) ? 0 : price, 
      stock: isNaN(stock) ? 0 : stock, 
      genericName, therapeuticFamily, form, dosage,
      minStock: isNaN(minStock) ? 0 : minStock,
      companyId 
    }
  })
  revalidatePath('/sales/products')
}

export async function updateProduct(id: string, formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const price = parseFloat(formData.get('price') as string)
  const stock = parseInt(formData.get('stock') as string)
  
  await prisma.product.updateMany({
    where: { id, companyId },
    data: { 
      price: isNaN(price) ? undefined : price, 
      stock: isNaN(stock) ? undefined : stock 
    }
  })
  revalidatePath('/sales/products')
}

// --- VENTES : Devis (Quotes) ---
export async function getQuotes() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.quotation.findMany({
    where: { companyId },
    include: { customer: true, lines: true },
    orderBy: { createdAt: 'desc' }
  })
}

export async function getQuoteById(id: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return null
  return await prisma.quotation.findFirst({
    where: { id, companyId },
    include: { 
      customer: true, 
      lines: { include: { product: true } } 
    }
  })
}

export async function updateQuoteStatus(id: string, status: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  await prisma.quotation.updateMany({
    where: { id, companyId },
    data: { status }
  })
  revalidatePath('/sales/quotes')
}

export async function saveQuote(payload: { customerId: string, lines: { productId: string, quantity: number, unitPrice: number }[], total: number }) {
  const companyId = await getSessionCompanyId()
  if (!companyId) throw new Error("Non autorisé")

  const quote = await prisma.quotation.create({
    data: {
      reference: generateReference('DEV'),
      customerId: payload.customerId,
      total: payload.total,
      status: 'DRAFT',
      companyId,
      lines: {
        create: payload.lines.map(line => ({
          productId: line.productId,
          quantity: line.quantity,
          unitPrice: line.unitPrice
        }))
      }
    }
  });

  revalidatePath('/sales/quotes');
  revalidatePath('/'); // Refresh dashboard
  return quote;
}

export async function convertQuoteToInvoice(quoteId: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) throw new Error("Non autorisé")

  const quote = await prisma.quotation.findFirst({
    where: { id: quoteId, companyId },
    include: { lines: true }
  })
  
  if (!quote) throw new Error("Devis introuvable")

  // Création de la facture
  const invoice = await prisma.invoice.create({
    data: {
      reference: generateReference('FAC'),
      customerId: quote.customerId,
      total: quote.total,
      status: 'DRAFT',
      companyId,
      lines: {
        create: quote.lines.map(line => ({
          productId: line.productId,
          quantity: line.quantity,
          unitPrice: line.unitPrice
        }))
      }
    }
  })

  // Mettre à jour le devis pour éviter les doublons de facturation
  await prisma.quotation.update({
    where: { id: quoteId },
    data: { status: 'INVOICED' }
  })

  revalidatePath('/finance/invoices')
  revalidatePath('/sales/quotes')
  return invoice
}

// --- PHARMACIE : Ordonnances ---
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'

export async function uploadPrescription(customerId: string, formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return { success: false, message: "Non autorisé" }

  const customer = await prisma.customer.findFirst({ where: { id: customerId, companyId } })
  if (!customer) return { success: false, message: "Client introuvable" }

  const doctorName = formData.get('doctorName') as string
  const notes = formData.get('notes') as string
  const file = formData.get('file') as File

  let fileUrl = null

  if (file && file.size > 0) {
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Save to public/uploads/prescriptions
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'prescriptions')
    try {
      await mkdir(uploadDir, { recursive: true })
    } catch (e) {
      // Ignore if exists
    }

    const uniqueFilename = `${Date.now()}-${safeUploadName(file.name)}`
    const filePath = join(uploadDir, uniqueFilename)
    
    await writeFile(filePath, buffer)
    fileUrl = `/uploads/prescriptions/${uniqueFilename}`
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

  revalidatePath(`/crm/customers/${customerId}`)
  return { success: true }
}
