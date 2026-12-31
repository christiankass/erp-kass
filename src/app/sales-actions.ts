"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { savePrescriptionFile } from "@/lib/uploads"
import { getActiveCompanyId } from "@/lib/session"
import { generateReference } from "@/lib/reference"
import { companyTaxRate, invoiceTotals, quoteTaxedLines } from "@/lib/invoicing"


// Licence expirée = actions bloquées côté serveur
const getSessionCompanyId = getActiveCompanyId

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
    include: { customer: true, lines: true, invoice: { select: { id: true, status: true } } },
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

// Taux de TVA que la facture issue d'un devis recevra (même source que convertQuoteToInvoice)
export async function getQuoteTaxRate() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return 0
  const company = await prisma.company.findUnique({ where: { id: companyId }, select: { defaultTaxRate: true, taxEnabled: true } })
  return companyTaxRate(company)
}

export async function updateQuoteStatus(id: string, status: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return
  // INVOICED est posé uniquement par convertQuoteToInvoice
  if (!['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED'].includes(status)) return

  await prisma.quotation.updateMany({
    where: { id, companyId, status: { not: 'INVOICED' } },
    data: { status }
  })
  revalidatePath('/sales/quotes')
}

export async function saveQuote(payload: { customerId: string, lines: { productId: string, quantity: number, unitPrice: number }[], total: number }) {
  const companyId = await getSessionCompanyId()
  if (!companyId) throw new Error("Non autorisé")

  const lines = payload.lines || []
  if (lines.length === 0 || lines.some(l => !l.productId || !Number.isInteger(l.quantity) || l.quantity <= 0 || !Number.isFinite(l.unitPrice) || l.unitPrice < 0)) {
    throw new Error("Lignes de devis invalides")
  }
  const [customer, productCount] = await Promise.all([
    prisma.customer.findFirst({ where: { id: payload.customerId, companyId }, select: { id: true } }),
    prisma.product.count({ where: { id: { in: lines.map(l => l.productId) }, companyId } })
  ])
  if (!customer || productCount !== new Set(lines.map(l => l.productId)).size) {
    throw new Error("Client ou produit introuvable")
  }
  // Le total est recalculé côté serveur, jamais repris du navigateur.
  // Il reste HT : la TVA (taux de l'entreprise) est ajoutée à l'affichage et à la facturation.
  const total = invoiceTotals(quoteTaxedLines(lines, 0)).subtotal

  const quote = await prisma.quotation.create({
    data: {
      reference: generateReference('DEV'),
      customerId: payload.customerId,
      total,
      status: 'DRAFT',
      companyId,
      lines: {
        create: lines.map(line => ({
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
  if (quote.status === 'INVOICED') throw new Error("Ce devis a déjà été facturé")

  const company = await prisma.company.findUnique({ where: { id: companyId }, select: { currency: true, defaultTaxRate: true, taxEnabled: true } })
  // Les prix du devis sont HT : on applique le taux de TVA par défaut (modifiable tant que la facture est en brouillon),
  // ou aucune TVA si elle est désactivée dans les paramètres. Même calcul que l'affichage du devis (companyTaxRate).
  const lines = quoteTaxedLines(
    quote.lines.map(line => ({ productId: line.productId, quantity: line.quantity, unitPrice: line.unitPrice })),
    companyTaxRate(company)
  )

  const invoice = await prisma.$transaction(async (tx) => {
    // Verrou : un seul appel peut passer le devis en INVOICED (évite la double facturation)
    const claimed = await tx.quotation.updateMany({
      where: { id: quoteId, companyId, status: { not: 'INVOICED' } },
      data: { status: 'INVOICED' }
    })
    if (claimed.count === 0) throw new Error("Ce devis a déjà été facturé")

    // Création de la facture en brouillon (numéro définitif attribué à la validation)
    return await tx.invoice.create({
      data: {
        reference: generateReference('BR'),
        customerId: quote.customerId,
        ...invoiceTotals(lines),
        currency: company?.currency || 'CDF',
        status: 'DRAFT',
        source: 'QUOTE',
        quotationId: quote.id,
        companyId,
        lines: { create: lines }
      }
    })
  })

  revalidatePath('/finance/invoices')
  revalidatePath('/sales/quotes')
  return invoice
}

// --- PHARMACIE : Ordonnances ---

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
    try {
      fileUrl = await savePrescriptionFile(file)
    } catch (e) {
      return { success: false, message: (e as Error).message }
    }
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
