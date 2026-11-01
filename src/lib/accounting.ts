import type { Prisma } from "@prisma/client"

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
