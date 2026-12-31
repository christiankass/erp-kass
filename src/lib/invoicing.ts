// Calculs et affichage partagés par le module de facturation (serveur et navigateur)

export const CURRENCIES = [
  { code: "CDF", label: "Franc congolais (CDF)" },
  { code: "USD", label: "Dollar américain (USD)" },
  { code: "XOF", label: "Franc CFA BCEAO (XOF)" },
  { code: "XAF", label: "Franc CFA BEAC (XAF)" },
  { code: "EUR", label: "Euro (EUR)" },
  { code: "GNF", label: "Franc guinéen (GNF)" },
  { code: "RWF", label: "Franc rwandais (RWF)" },
  { code: "BIF", label: "Franc burundais (BIF)" },
  { code: "MAD", label: "Dirham marocain (MAD)" },
  { code: "NGN", label: "Naira (NGN)" },
  { code: "GHS", label: "Cedi (GHS)" },
  { code: "KES", label: "Shilling kényan (KES)" },
]

export const PAYMENT_METHODS: Record<string, string> = {
  CASH: "Espèces",
  BANK: "Banque / Virement",
  MOBILE_MONEY: "Mobile Money",
}

export const INVOICE_STATUSES: Record<string, { label: string; tone: "success" | "info" | "warning" | "danger" }> = {
  DRAFT: { label: "Brouillon", tone: "warning" },
  SENT: { label: "Émise", tone: "info" },
  PARTIALLY_PAID: { label: "Partiellement payée", tone: "warning" },
  PAID: { label: "Payée", tone: "success" },
  CANCELLED: { label: "Annulée", tone: "danger" },
}

// Arrondi au centime : évite les écarts de virgule flottante dans les totaux
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

export type TaxedLine = { quantity: number; unitPrice: number; taxRate: number }

export function lineAmounts(line: TaxedLine) {
  const subtotal = round2(line.quantity * line.unitPrice)
  const tax = round2(subtotal * line.taxRate / 100)
  return { subtotal, tax, total: round2(subtotal + tax) }
}

export function invoiceTotals(lines: TaxedLine[]) {
  let subtotal = 0
  let taxTotal = 0
  for (const line of lines) {
    const a = lineAmounts(line)
    subtotal += a.subtotal
    taxTotal += a.tax
  }
  subtotal = round2(subtotal)
  taxTotal = round2(taxTotal)
  return { subtotal, taxTotal, total: round2(subtotal + taxTotal) }
}

// Taux de TVA appliqué par défaut aux nouvelles factures : celui des paramètres, 0 si la TVA est désactivée.
// Sert aussi aux devis (leurs lignes n'ont pas de taux) : le devis annonce la TVA de la facture qui en sortira.
export function companyTaxRate(company: { taxEnabled?: boolean | null; defaultTaxRate?: number | null } | null | undefined) {
  return company?.taxEnabled === false ? 0 : (company?.defaultTaxRate ?? 0)
}

// Lignes d'un devis (prix HT, sans taux) complétées du taux de l'entreprise
export function quoteTaxedLines<T extends { quantity: number; unitPrice: number }>(lines: T[], taxRate: number) {
  return lines.map(line => ({ ...line, taxRate }))
}

// Ventilation de la TVA par taux, pour le pied de facture
export function taxBreakdown(lines: TaxedLine[]) {
  const byRate = new Map<number, { base: number; tax: number }>()
  for (const line of lines) {
    const a = lineAmounts(line)
    const entry = byRate.get(line.taxRate) || { base: 0, tax: 0 }
    entry.base = round2(entry.base + a.subtotal)
    entry.tax = round2(entry.tax + a.tax)
    byRate.set(line.taxRate, entry)
  }
  return [...byRate.entries()].sort((a, b) => a[0] - b[0]).map(([rate, v]) => ({ rate, ...v }))
}

// decimals : nombre maximal de décimales (0 pour les chiffres arrondis des tableaux de bord)
export function formatMoney(amount: number, currency = "CDF", decimals?: number) {
  const digits = decimals === undefined ? {} : { minimumFractionDigits: 0, maximumFractionDigits: decimals }
  try {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency, ...digits }).format(amount)
  } catch {
    return `${amount.toLocaleString("fr-FR", digits)} ${currency}`
  }
}

export function isOverdue(invoice: { status: string; dueDate: Date | null }) {
  return Boolean(
    invoice.dueDate &&
    (invoice.status === "SENT" || invoice.status === "PARTIALLY_PAID") &&
    invoice.dueDate < new Date(new Date().toDateString())
  )
}
