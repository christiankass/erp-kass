import type { Prisma } from "@prisma/client"
import { lineAmounts, round2, PAYMENT_METHODS } from "@/lib/invoicing"

type Tx = Prisma.TransactionClient

// Comptes utilisés par les écritures automatiques (créés à la volée s'ils manquent)
export const ACCOUNTS = {
  customers: { code: "411", name: "Clients", type: "ASSET" },
  salesGoods: { code: "701", name: "Ventes de marchandises", type: "REVENUE" },
  salesServices: { code: "706", name: "Services vendus", type: "REVENUE" },
  vatCollected: { code: "4431", name: "TVA facturée sur ventes", type: "LIABILITY" },
}

const PAYMENT_ACCOUNTS: Record<string, { code: string; name: string; type: string }> = {
  CASH: { code: "531", name: "Caisse", type: "ASSET" },
  BANK: { code: "512", name: "Banque", type: "ASSET" },
  CARD: { code: "512", name: "Banque", type: "ASSET" },
  MOBILE_MONEY: { code: "552", name: "Monnaie électronique (Mobile Money)", type: "ASSET" },
}

export function paymentAccount(method: string) {
  return PAYMENT_ACCOUNTS[method] || PAYMENT_ACCOUNTS.BANK
}

export async function getOrCreateAccount(tx: Tx, companyId: string, account: { code: string; name: string; type: string }) {
  const existing = await tx.account.findFirst({ where: { code: account.code, companyId } })
  if (existing) return existing.id
  const created = await tx.account.create({ data: { ...account, companyId } })
  return created.id
}

// Numéro suivant d'une suite continue, propre à l'entreprise et à l'année (FAC-2026-00001)
export async function nextSequenceNumber(tx: Tx, companyId: string, prefix: string, date = new Date()) {
  const year = date.getFullYear()
  const seq = await tx.documentSequence.upsert({
    where: { companyId_prefix_year: { companyId, prefix, year } },
    create: { companyId, prefix, year, lastNumber: 1 },
    update: { lastNumber: { increment: 1 } },
  })
  return `${prefix}-${year}-${seq.lastNumber.toString().padStart(5, "0")}`
}

// Écriture de vente : 411 au débit (TTC), 701/706 (HT) et 4431 (TVA) au crédit
export async function bookSale(tx: Tx, companyId: string, invoiceId: string, reference: string, date: Date) {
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

// Validation d'un brouillon : numéro définitif continu, statut « émise » et écriture de vente.
// Utilisée par la validation manuelle et par la facturation des abonnements.
export async function issueDraftInvoice(tx: Tx, companyId: string, id: string, issuedAt = new Date()) {
  const invoice = await tx.invoice.findFirst({ where: { id, companyId, status: 'DRAFT' }, include: { _count: { select: { lines: true } } } })
  if (!invoice) throw new Error("Seul un brouillon peut être validé")
  if (!invoice.customerId) throw new Error("La facture n'a pas de client")
  if (invoice._count.lines === 0) throw new Error("La facture n'a aucune ligne")

  const reference = await nextSequenceNumber(tx, companyId, 'FAC', issuedAt)
  // Verrou : un seul appel peut valider ce brouillon
  const claimed = await tx.invoice.updateMany({
    where: { id, companyId, status: 'DRAFT' },
    data: { status: 'SENT', reference, issuedAt }
  })
  if (claimed.count === 0) throw new Error("Seul un brouillon peut être validé")
  await bookSale(tx, companyId, id, reference, issuedAt)
  return reference
}

// Encaissement d'une facture validée (émise ou partiellement payée), dans une transaction ouverte :
// statut et reste à payer (verrou optimiste), ligne InvoicePayment et écriture de règlement
// PAY-… (531 caisse / 512 banque / 552 mobile money au débit, 411 au crédit).
// Le montant et le mode sont validés par l'appelant. Lève une erreur au message affichable.
export async function recordInvoicePaymentTx(
  tx: Tx,
  companyId: string,
  invoiceId: string,
  payment: { amount: number; method: string; date: Date; reference?: string | null }
) {
  const amount = round2(payment.amount)
  const invoice = await tx.invoice.findFirst({ where: { id: invoiceId, companyId, status: { in: ['SENT', 'PARTIALLY_PAID'] } } })
  if (!invoice) throw new Error("Cette facture ne peut pas recevoir de paiement")

  const remaining = round2(invoice.total - invoice.amountPaid)
  if (amount > remaining) throw new Error(`Le montant dépasse le reste à payer (${remaining})`)

  const amountPaid = round2(invoice.amountPaid + amount)
  const status = amountPaid >= invoice.total ? 'PAID' : 'PARTIALLY_PAID'
  // Verrou optimiste : échoue si un autre paiement a été enregistré entre-temps
  const updated = await tx.invoice.updateMany({
    where: { id: invoiceId, companyId, amountPaid: invoice.amountPaid, status: invoice.status },
    data: { amountPaid, status, paymentMethod: payment.method, issuedAt: invoice.issuedAt ?? new Date() }
  })
  if (updated.count === 0) throw new Error("La facture a été modifiée entre-temps, réessayez")

  // Factures émises avant la comptabilisation automatique : la vente n'a jamais été passée en 411
  if (!invoice.issuedAt) await bookSale(tx, companyId, invoiceId, invoice.reference, new Date())

  const created = await tx.invoicePayment.create({
    data: { invoiceId, amount, method: payment.method, reference: payment.reference?.trim() || null, date: payment.date, companyId }
  })

  await tx.journalEntry.create({
    data: {
      reference: `PAY-${invoice.reference}`,
      description: `Règlement facture ${invoice.reference} (${PAYMENT_METHODS[payment.method]})`,
      date: payment.date,
      companyId,
      lines: {
        create: [
          { accountId: await getOrCreateAccount(tx, companyId, paymentAccount(payment.method)), debit: amount, credit: 0 },
          { accountId: await getOrCreateAccount(tx, companyId, ACCOUNTS.customers), debit: 0, credit: amount }
        ]
      }
    }
  })
  return { reference: invoice.reference, amountPaid, status, paymentId: created.id }
}
