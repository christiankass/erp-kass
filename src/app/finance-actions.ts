"use server"

import { prisma } from "@/lib/db"
import type { Prisma } from "@prisma/client"
import { revalidatePath } from "next/cache"
import { getActiveCompanyId } from "@/lib/session"
import { generateReference } from "@/lib/reference"
import { ACCOUNTS, bookSale, getOrCreateAccount, issueDraftInvoice, paymentAccount } from "@/lib/accounting"
import { invoiceTotals, round2, PAYMENT_METHODS } from "@/lib/invoicing"
import { billingPeriod } from "@/lib/billing"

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
  revalidatePath('/billing', 'layout')
  revalidatePath('/sales', 'layout')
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
      subscription: { select: { id: true, reference: true } },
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
    prisma.company.findUnique({ where: { id: companyId }, select: { currency: true, defaultTaxRate: true, taxEnabled: true } }),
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

  // TVA désactivée dans les paramètres : le brouillon est enregistré sans TVA, quoi qu'envoie le formulaire
  const settings = await prisma.company.findUnique({ where: { id: companyId }, select: { taxEnabled: true } })
  const taxEnabled = settings?.taxEnabled ?? true
  const lines = payload.lines.map(l => ({
    productId: l.productId,
    quantity: l.quantity,
    unitPrice: round2(l.unitPrice),
    taxRate: taxEnabled ? round2(l.taxRate) : 0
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
    // Brouillon d'abonnement supprimé : sa période, si c'est la dernière, redevient à facturer
    if (invoice.subscriptionId && invoice.periodStart) {
      const sub = await tx.subscription.findFirst({ where: { id: invoice.subscriptionId, companyId }, select: { id: true, startDate: true, interval: true, cyclesDone: true, status: true } })
      if (sub && sub.cyclesDone > 0 && (sub.status === 'ACTIVE' || sub.status === 'ENDED')) {
        const last = billingPeriod(sub.startDate, sub.interval, sub.cyclesDone - 1)
        if (last.start.getTime() === invoice.periodStart.getTime()) {
          await tx.subscription.update({ where: { id: sub.id }, data: { cyclesDone: sub.cyclesDone - 1, nextBillingDate: last.start, status: 'ACTIVE' } })
        }
      }
    }
    // Le devis d'origine redevient facturable
    if (invoice.quotationId) {
      await tx.quotation.updateMany({ where: { id: invoice.quotationId, companyId, status: 'INVOICED' }, data: { status: 'ACCEPTED' } })
    }
  })
  revalidateInvoices()
  revalidatePath('/sales/quotes')
  return { ok: true }
}

// Validation : numéro définitif continu, statut « émise » et écriture de vente
export async function issueInvoice(id: string): Promise<ActionResult> {
  const companyId = await getSessionCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }

  try {
    await prisma.$transaction(tx => issueDraftInvoice(tx, companyId, id))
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

// Contre-passe un encaissement : il reste dans l'historique, marqué annulé, avec son motif.
// L'écriture de règlement est inversée (411 au débit, caisse / banque / mobile money au crédit).
async function reversePayment(
  tx: Prisma.TransactionClient,
  companyId: string,
  invoiceReference: string,
  payment: { id: string; amount: number; method: string },
  reason: string,
  now: Date
) {
  const claimed = await tx.invoicePayment.updateMany({
    where: { id: payment.id, companyId, cancelledAt: null },
    data: { cancelledAt: now, cancelReason: reason }
  })
  if (claimed.count === 0) throw new Error("Cet encaissement a déjà été annulé")
  await tx.journalEntry.create({
    data: {
      reference: `ANN-PAY-${invoiceReference}`,
      description: `Annulation règlement facture ${invoiceReference} (${PAYMENT_METHODS[payment.method] || payment.method})${reason ? ` : ${reason}` : ''}`,
      date: now,
      companyId,
      lines: {
        create: [
          { accountId: await getOrCreateAccount(tx, companyId, ACCOUNTS.customers), debit: payment.amount, credit: 0 },
          { accountId: await getOrCreateAccount(tx, companyId, paymentAccount(payment.method)), debit: 0, credit: payment.amount }
        ]
      }
    }
  })
}

function cleanReason(reason: string | undefined) {
  return (reason || '').trim().slice(0, 500)
}

// Annulation d'un encaissement : la facture retrouve son reste à payer et son statut
export async function cancelPayment(paymentId: string, reason: string): Promise<ActionResult> {
  const companyId = await getSessionCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const motif = cleanReason(reason)
  if (motif.length < 3) return { ok: false, error: "Indiquez le motif de l'annulation" }

  let invoiceId = ''
  try {
    await prisma.$transaction(async (tx) => {
      const payment = await tx.invoicePayment.findFirst({
        where: { id: paymentId, companyId },
        include: { invoice: true }
      })
      if (!payment) throw new Error("Encaissement introuvable")
      if (payment.cancelledAt) throw new Error("Cet encaissement a déjà été annulé")
      const invoice = payment.invoice
      invoiceId = invoice.id
      if (invoice.source === 'POS') throw new Error("Un ticket de caisse s'annule depuis la caisse")
      if (!['SENT', 'PARTIALLY_PAID', 'PAID'].includes(invoice.status)) throw new Error("Cette facture ne permet pas d'annuler ses encaissements")

      const now = new Date()
      const amountPaid = Math.max(0, round2(invoice.amountPaid - payment.amount))
      const status = amountPaid <= 0 ? 'SENT' : amountPaid >= invoice.total ? 'PAID' : 'PARTIALLY_PAID'
      const lastActive = await tx.invoicePayment.findFirst({
        where: { invoiceId: invoice.id, companyId, cancelledAt: null, id: { not: payment.id } },
        orderBy: { date: 'desc' },
        select: { method: true }
      })
      // Verrou optimiste : échoue si un autre paiement a été enregistré ou annulé entre-temps
      const updated = await tx.invoice.updateMany({
        where: { id: invoice.id, companyId, amountPaid: invoice.amountPaid, status: invoice.status },
        data: { amountPaid, status, paymentMethod: lastActive?.method ?? null }
      })
      if (updated.count === 0) throw new Error("La facture a été modifiée entre-temps, réessayez")

      await reversePayment(tx, companyId, invoice.reference, payment, motif, now)
    })
  } catch (e) {
    return { ok: false, error: (e as Error).message || "Erreur lors de l'annulation de l'encaissement" }
  }
  revalidateInvoices(invoiceId)
  return { ok: true, id: invoiceId }
}

// Annulation d'une facture validée : elle garde son numéro et apparaît « Annulée ».
// L'écriture de vente est contre-passée. Si la facture a reçu des paiements, ils sont
// annulés dans la même opération (et contre-passés), puisque l'argent doit être rendu au client.
export async function cancelInvoice(id: string, reason?: string): Promise<ActionResult> {
  const companyId = await getSessionCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const motif = cleanReason(reason)

  try {
    await prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.findFirst({
        where: { id, companyId },
        include: { payments: { where: { cancelledAt: null } } }
      })
      if (!invoice || !['DRAFT', 'SENT', 'PARTIALLY_PAID', 'PAID'].includes(invoice.status)) {
        throw new Error("Cette facture ne peut pas être annulée")
      }
      if (invoice.source === 'POS') throw new Error("Un ticket de caisse s'annule depuis la caisse")
      if (invoice.status !== 'DRAFT' && motif.length < 3) throw new Error("Indiquez le motif de l'annulation")

      const now = new Date()
      const claimed = await tx.invoice.updateMany({
        where: { id, companyId, status: invoice.status, amountPaid: invoice.amountPaid },
        data: { status: 'CANCELLED', quotationId: null, amountPaid: 0, cancelledAt: now, cancelReason: motif || null }
      })
      if (claimed.count === 0) throw new Error("La facture a été modifiée entre-temps, réessayez")

      if (invoice.quotationId) {
        await tx.quotation.updateMany({ where: { id: invoice.quotationId, companyId, status: 'INVOICED' }, data: { status: 'ACCEPTED' } })
      }

      // Facture d'abonnement : sa période n'est pas refacturée d'office (l'annulation peut vouloir
      // dire « ne pas facturer ») ; elle se refacture à la demande depuis la facture annulée (rebillCancelledInvoice)

      // Les encaissements d'abord, puis la vente
      for (const payment of invoice.payments) {
        await reversePayment(tx, companyId, invoice.reference, payment, motif, now)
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
              description: `Annulation facture ${invoice.reference}${motif ? ` : ${motif}` : ''}`,
              date: now,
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

// Suppression définitive d'une facture déjà annulée : elle disparaît des listes avec ses
// paiements annulés. Les écritures du journal (vente, règlements et leurs contre-passations)
// restent en place puisqu'elles se compensent, et le numéro n'est jamais réattribué.
export async function deleteCancelledInvoice(id: string): Promise<ActionResult> {
  const companyId = await getSessionCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }

  const invoice = await prisma.invoice.findFirst({ where: { id, companyId }, select: { status: true, source: true } })
  if (!invoice) return { ok: false, error: "Facture introuvable" }
  if (invoice.source === 'POS') return { ok: false, error: "Un ticket de caisse ne peut pas être supprimé ici" }
  if (invoice.status !== 'CANCELLED') return { ok: false, error: "Annulez d'abord la facture : seule une facture annulée peut être supprimée" }

  const deleted = await prisma.invoice.deleteMany({ where: { id, companyId, status: 'CANCELLED', source: { not: 'POS' } } })
  if (deleted.count === 0) return { ok: false, error: "La facture a été modifiée entre-temps, réessayez" }
  revalidateInvoices()
  return { ok: true }
}
