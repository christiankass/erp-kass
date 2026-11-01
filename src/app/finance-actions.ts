"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import type { Prisma } from "@prisma/client"
import { getActiveCompanyId } from "@/lib/session"
import { generateReference } from "@/lib/reference"
import { ACCOUNTS, getOrCreateAccount, nextSequenceNumber, paymentAccount } from "@/lib/accounting"
import { invoiceTotals, lineAmounts, round2, PAYMENT_METHODS } from "@/lib/invoicing"

// Licence expirée = actions bloquées côté serveur
const getSessionCompanyId = getActiveCompanyId

// ─── Plan Comptable ───────────────────────────────────────────────────────────

export async function getAccounts() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.account.findMany({ where: { companyId }, orderBy: { code: 'asc' } })
}

export async function createAccount(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const code = formData.get('code') as string
  const name = formData.get('name') as string
  const type = formData.get('type') as string

  if (!code || !name) return

  try {
    await prisma.account.create({ data: { code, name, type, companyId } })
  } catch { /* ignore duplicate code */ }
  revalidatePath('/finance/accounts')
}

// ─── Journal des écritures ────────────────────────────────────────────────────

export async function getJournalEntries() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.journalEntry.findMany({
    where: { companyId },
    include: { lines: { include: { account: true } } },
    orderBy: { date: 'desc' }
  })
}

export async function createJournalEntry(formData: FormData) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return

  const reference = formData.get('reference') as string
  const description = formData.get('description') as string
  const debitAccountId = formData.get('debitAccountId') as string
  const debitAmount = parseFloat(formData.get('amount') as string)
  const creditAccountId = formData.get('creditAccountId') as string

  if (!reference || !debitAccountId || !creditAccountId || isNaN(debitAmount)) return

  // Vérifie que les comptes appartiennent à l'entreprise
  const [debitAcc, creditAcc] = await Promise.all([
    prisma.account.findFirst({ where: { id: debitAccountId, companyId } }),
    prisma.account.findFirst({ where: { id: creditAccountId, companyId } })
  ])
  if (!debitAcc || !creditAcc) return

  await prisma.journalEntry.create({
    data: {
      reference,
      description,
      companyId,
      lines: {
        create: [
          { accountId: debitAccountId, debit: debitAmount, credit: 0 },
          { accountId: creditAccountId, debit: 0, credit: debitAmount }
        ]
      }
    }
  })

  revalidatePath('/finance/journal')
}

// ─── Factures ────────────────────────────────────────────────────────────────

type ActionResult = { ok: true; id?: string } | { ok: false; error: string }

export type InvoicePayload = {
  customerId: string
  dueDate: string | null
  notes: string | null
  lines: { productId: string; quantity: number; unitPrice: number; taxRate: number }[]
}

function revalidateInvoices(id?: string) {
  revalidatePath('/finance/invoices')
  revalidatePath('/finance/dashboard')
  revalidatePath('/finance/journal')
  if (id) revalidatePath(`/finance/invoices/${id}`)
}

export async function getInvoices() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return []
  return await prisma.invoice.findMany({
    where: { companyId },
    include: { customer: true },
    orderBy: { createdAt: 'desc' }
  })
}

export async function getInvoiceById(id: string) {
  const companyId = await getSessionCompanyId()
  if (!companyId) return null
  return await prisma.invoice.findFirst({
    where: { id, companyId },
    include: {
      customer: true,
      quotation: { select: { id: true, reference: true } },
      lines: { include: { product: true } },
      payments: { orderBy: { date: 'asc' } }
    }
  })
}

// Clients, produits et réglages nécessaires au formulaire de facture
export async function getInvoiceFormData() {
  const companyId = await getSessionCompanyId()
  if (!companyId) return null
  const [company, customers, products] = await Promise.all([
    prisma.company.findUnique({ where: { id: companyId }, select: { currency: true, defaultTaxRate: true } }),
    prisma.customer.findMany({ where: { companyId }, select: { id: true, name: true }, orderBy: { name: 'asc' } }),
    prisma.product.findMany({ where: { companyId }, select: { id: true, name: true, price: true, type: true }, orderBy: { name: 'asc' } })
  ])
  if (!company) return null
  return { ...company, customers, products }
}

async function validatePayload(companyId: string, payload: InvoicePayload): Promise<string | null> {
  const lines = payload.lines || []
  if (!payload.customerId) return "Veuillez choisir un client"
  if (lines.length === 0) return "Ajoutez au moins une ligne"
  if (lines.some(l =>
    !l.productId ||
    !Number.isInteger(l.quantity) || l.quantity <= 0 ||
    !Number.isFinite(l.unitPrice) || l.unitPrice < 0 ||
    !Number.isFinite(l.taxRate) || l.taxRate < 0 || l.taxRate > 100
  )) return "Lignes de facture invalides"
  if (payload.dueDate && isNaN(new Date(payload.dueDate).getTime())) return "Date d'échéance invalide"

  const [customer, productCount] = await Promise.all([
    prisma.customer.findFirst({ where: { id: payload.customerId, companyId }, select: { id: true } }),
    prisma.product.count({ where: { id: { in: lines.map(l => l.productId) }, companyId } })
  ])
  if (!customer || productCount !== new Set(lines.map(l => l.productId)).size) return "Client ou produit introuvable"
  return null
}

// Crée un brouillon, ou met à jour un brouillon existant. Les totaux sont toujours recalculés ici.
export async function saveInvoiceDraft(payload: InvoicePayload, id?: string): Promise<ActionResult> {
  const companyId = await getSessionCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }

  const error = await validatePayload(companyId, payload)
  if (error) return { ok: false, error }

  const lines = payload.lines.map(l => ({
    productId: l.productId,
    quantity: l.quantity,
    unitPrice: round2(l.unitPrice),
    taxRate: round2(l.taxRate)
  }))
  const totals = invoiceTotals(lines)
  const data = {
    customerId: payload.customerId,
    dueDate: payload.dueDate ? new Date(payload.dueDate) : null,
    notes: payload.notes?.trim() || null,
    ...totals
  }

  if (id) {
    const updated = await prisma.$transaction(async (tx) => {
      const res = await tx.invoice.updateMany({ where: { id, companyId, status: 'DRAFT' }, data })
      if (res.count === 0) return false
      await tx.invoiceLine.deleteMany({ where: { invoiceId: id } })
      await tx.invoiceLine.createMany({ data: lines.map(l => ({ ...l, invoiceId: id })) })
      return true
    })
    if (!updated) return { ok: false, error: "Seul un brouillon peut être modifié" }
    revalidateInvoices(id)
    return { ok: true, id }
  }

  const company = await prisma.company.findUnique({ where: { id: companyId }, select: { currency: true } })
  const invoice = await prisma.invoice.create({
    data: {
      ...data,
      // Référence provisoire : le numéro définitif est attribué à la validation
      reference: generateReference('BR'),
      currency: company?.currency || 'CDF',
      status: 'DRAFT',
      source: 'MANUAL',
      companyId,
      lines: { create: lines }
    }
  })
  revalidateInvoices()
  return { ok: true, id: invoice.id }
}

export async function deleteDraftInvoice(id: string): Promise<ActionResult> {
  const companyId = await getSessionCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }

  const invoice = await prisma.invoice.findFirst({ where: { id, companyId, status: 'DRAFT' } })
  if (!invoice) return { ok: false, error: "Seul un brouillon peut être supprimé" }

  await prisma.$transaction(async (tx) => {
    await tx.invoice.delete({ where: { id } })
    // Le devis d'origine redevient facturable
    if (invoice.quotationId) {
      await tx.quotation.updateMany({ where: { id: invoice.quotationId, companyId, status: 'INVOICED' }, data: { status: 'ACCEPTED' } })
    }
  })
  revalidateInvoices()
  revalidatePath('/sales/quotes')
  return { ok: true }
}

// Écriture de vente : 411 au débit (TTC), 701/706 (HT) et 4431 (TVA) au crédit
async function bookSale(tx: Prisma.TransactionClient, companyId: string, invoiceId: string, reference: string, date: Date) {
  const lines = await tx.invoiceLine.findMany({ where: { invoiceId }, include: { product: { select: { type: true } } } })
  let goods = 0, services = 0, tax = 0
  for (const line of lines) {
    const a = lineAmounts(line)
    if (line.product.type === 'SERVICE') services += a.subtotal
    else goods += a.subtotal
    tax += a.tax
  }
  goods = round2(goods); services = round2(services); tax = round2(tax)
  const total = round2(goods + services + tax)
  if (total <= 0) return

  const entryLines: { accountId: string; debit: number; credit: number }[] = [
    { accountId: await getOrCreateAccount(tx, companyId, ACCOUNTS.customers), debit: total, credit: 0 }
  ]
  if (goods > 0) entryLines.push({ accountId: await getOrCreateAccount(tx, companyId, ACCOUNTS.salesGoods), debit: 0, credit: goods })
  if (services > 0) entryLines.push({ accountId: await getOrCreateAccount(tx, companyId, ACCOUNTS.salesServices), debit: 0, credit: services })
  if (tax > 0) entryLines.push({ accountId: await getOrCreateAccount(tx, companyId, ACCOUNTS.vatCollected), debit: 0, credit: tax })

  await tx.journalEntry.create({
    data: {
      reference,
      description: `Facture ${reference}`,
      date,
      companyId,
      lines: { create: entryLines }
    }
  })
}

// Validation : numéro définitif continu, statut « émise » et écriture de vente
export async function issueInvoice(id: string): Promise<ActionResult> {
  const companyId = await getSessionCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }

  try {
    await prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.findFirst({ where: { id, companyId, status: 'DRAFT' }, include: { _count: { select: { lines: true } } } })
      if (!invoice) throw new Error("Seul un brouillon peut être validé")
      if (!invoice.customerId) throw new Error("La facture n'a pas de client")
      if (invoice._count.lines === 0) throw new Error("La facture n'a aucune ligne")

      const issuedAt = new Date()
      const reference = await nextSequenceNumber(tx, companyId, 'FAC', issuedAt)
      // Verrou : un seul appel peut valider ce brouillon
      const claimed = await tx.invoice.updateMany({
        where: { id, companyId, status: 'DRAFT' },
        data: { status: 'SENT', reference, issuedAt }
      })
      if (claimed.count === 0) throw new Error("Seul un brouillon peut être validé")
      await bookSale(tx, companyId, id, reference, issuedAt)
    })
  } catch (e) {
    return { ok: false, error: (e as Error).message || "Erreur lors de la validation" }
  }
  revalidateInvoices(id)
  return { ok: true, id }
}

export async function recordPayment(id: string, input: { amount: number; method: string; date?: string; reference?: string }): Promise<ActionResult> {
  const companyId = await getSessionCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }

  const amount = round2(Number(input.amount))
  if (!Number.isFinite(amount) || amount <= 0) return { ok: false, error: "Montant invalide" }
  if (!PAYMENT_METHODS[input.method]) return { ok: false, error: "Mode de paiement invalide" }
  const date = input.date ? new Date(input.date) : new Date()
  if (isNaN(date.getTime())) return { ok: false, error: "Date invalide" }

  try {
    await prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.findFirst({ where: { id, companyId, status: { in: ['SENT', 'PARTIALLY_PAID'] } } })
      if (!invoice) throw new Error("Cette facture ne peut pas recevoir de paiement")

      const remaining = round2(invoice.total - invoice.amountPaid)
      if (amount > remaining) throw new Error(`Le montant dépasse le reste à payer (${remaining})`)

      const amountPaid = round2(invoice.amountPaid + amount)
      const status = amountPaid >= invoice.total ? 'PAID' : 'PARTIALLY_PAID'
      // Verrou optimiste : échoue si un autre paiement a été enregistré entre-temps
      const updated = await tx.invoice.updateMany({
        where: { id, companyId, amountPaid: invoice.amountPaid, status: invoice.status },
        data: { amountPaid, status, paymentMethod: input.method, issuedAt: invoice.issuedAt ?? new Date() }
      })
      if (updated.count === 0) throw new Error("La facture a été modifiée entre-temps, réessayez")

      // Factures émises avant la comptabilisation automatique : la vente n'a jamais été passée en 411
      if (!invoice.issuedAt) await bookSale(tx, companyId, id, invoice.reference, new Date())

      await tx.invoicePayment.create({
        data: { invoiceId: id, amount, method: input.method, reference: input.reference?.trim() || null, date, companyId }
      })

      await tx.journalEntry.create({
        data: {
          reference: `PAY-${invoice.reference}`,
          description: `Règlement facture ${invoice.reference} (${PAYMENT_METHODS[input.method]})`,
          date,
          companyId,
          lines: {
            create: [
              { accountId: await getOrCreateAccount(tx, companyId, paymentAccount(input.method)), debit: amount, credit: 0 },
              { accountId: await getOrCreateAccount(tx, companyId, ACCOUNTS.customers), debit: 0, credit: amount }
            ]
          }
        }
      })
    })
  } catch (e) {
    return { ok: false, error: (e as Error).message || "Erreur lors de l'enregistrement du paiement" }
  }
  revalidateInvoices(id)
  return { ok: true, id }
}

// Règle le reste dû en une fois
export async function markInvoiceAsPaid(id: string, paymentMethod: string): Promise<ActionResult> {
  const companyId = await getSessionCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const invoice = await prisma.invoice.findFirst({ where: { id, companyId }, select: { total: true, amountPaid: true } })
  if (!invoice) return { ok: false, error: "Facture introuvable" }
  return recordPayment(id, { amount: round2(invoice.total - invoice.amountPaid), method: paymentMethod })
}

// Annulation d'une facture sans paiement. Une facture émise est contre-passée dans le journal.
export async function cancelInvoice(id: string): Promise<ActionResult> {
  const companyId = await getSessionCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }

  try {
    await prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.findFirst({ where: { id, companyId } })
      if (!invoice || !['DRAFT', 'SENT'].includes(invoice.status) || invoice.amountPaid > 0) {
        throw new Error("Seule une facture sans paiement peut être annulée")
      }
      const claimed = await tx.invoice.updateMany({
        where: { id, companyId, status: invoice.status, amountPaid: 0 },
        data: { status: 'CANCELLED', quotationId: null }
      })
      if (claimed.count === 0) throw new Error("La facture a été modifiée entre-temps, réessayez")

      if (invoice.quotationId) {
        await tx.quotation.updateMany({ where: { id: invoice.quotationId, companyId, status: 'INVOICED' }, data: { status: 'ACCEPTED' } })
      }

      // Contre-passation de l'écriture de vente (mêmes comptes, débit et crédit inversés)
      if (invoice.issuedAt) {
        const sale = await tx.journalEntry.findFirst({
          where: { companyId, reference: invoice.reference, description: `Facture ${invoice.reference}` },
          include: { lines: true }
        })
        if (sale) {
          await tx.journalEntry.create({
            data: {
              reference: `ANN-${invoice.reference}`,
              description: `Annulation facture ${invoice.reference}`,
              companyId,
              lines: { create: sale.lines.map(l => ({ accountId: l.accountId, debit: l.credit, credit: l.debit })) }
            }
          })
        }
      }
    })
  } catch (e) {
    return { ok: false, error: (e as Error).message || "Erreur lors de l'annulation" }
  }
  revalidateInvoices(id)
  revalidatePath('/sales/quotes')
  return { ok: true, id }
}
