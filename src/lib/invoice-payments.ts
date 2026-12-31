import type { Prisma } from "@prisma/client"
import { ACCOUNTS, bookSale, getOrCreateAccount, paymentAccount } from "@/lib/accounting"
import { PAYMENT_METHODS, round2 } from "@/lib/invoicing"

type Tx = Prisma.TransactionClient

/**
 * Encaissement d'une facture émise, dans une transaction ouverte par l'appelant :
 * paiement, statut (partielle / payée) et écriture de règlement (caisse, banque ou 552 au débit, 411 au crédit).
 * Mêmes règles que l'encaissement saisi à la main (recordPayment dans finance-actions.ts).
 * Lève une erreur lisible si la facture ne peut pas recevoir ce montant.
 */
export async function recordInvoicePaymentTx(
  tx: Tx,
  companyId: string,
  invoiceId: string,
  input: { amount: number; method: string; date: Date; reference: string | null }
) {
  const amount = round2(input.amount)
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("Montant invalide")
  if (!PAYMENT_METHODS[input.method]) throw new Error("Mode de paiement invalide")

  const invoice = await tx.invoice.findFirst({ where: { id: invoiceId, companyId, status: { in: ["SENT", "PARTIALLY_PAID"] } } })
  if (!invoice) throw new Error("Cette facture ne peut pas recevoir de paiement")

  const remaining = round2(invoice.total - invoice.amountPaid)
  if (amount > remaining) throw new Error(`Le montant dépasse le reste à payer (${remaining})`)

  const amountPaid = round2(invoice.amountPaid + amount)
  const status = amountPaid >= invoice.total ? "PAID" : "PARTIALLY_PAID"
  // Verrou optimiste : échoue si un autre paiement a été enregistré entre-temps
  const updated = await tx.invoice.updateMany({
    where: { id: invoiceId, companyId, amountPaid: invoice.amountPaid, status: invoice.status },
    data: { amountPaid, status, paymentMethod: input.method, issuedAt: invoice.issuedAt ?? new Date() },
  })
  if (updated.count === 0) throw new Error("La facture a été modifiée entre-temps, réessayez")

  if (!invoice.issuedAt) await bookSale(tx, companyId, invoiceId, invoice.reference, new Date())

  const payment = await tx.invoicePayment.create({
    data: { invoiceId, amount, method: input.method, reference: input.reference, date: input.date, companyId },
  })

  await tx.journalEntry.create({
    data: {
      reference: `PAY-${invoice.reference}`,
      description: `Règlement facture ${invoice.reference} (${PAYMENT_METHODS[input.method]})`,
      date: input.date,
      companyId,
      lines: {
        create: [
          { accountId: await getOrCreateAccount(tx, companyId, paymentAccount(input.method)), debit: amount, credit: 0 },
          { accountId: await getOrCreateAccount(tx, companyId, ACCOUNTS.customers), debit: 0, credit: amount },
        ],
      },
    },
  })
  return { paymentId: payment.id, invoiceReference: invoice.reference, status }
}
