// Application Facturation : périodicités et calcul des périodes d'abonnement (serveur et navigateur)
import { round2 } from "@/lib/invoicing"

export const BILLING_INTERVALS: Record<string, { label: string; months: number }> = {
  MONTHLY: { label: "Mensuel", months: 1 },
  QUARTERLY: { label: "Trimestriel", months: 3 },
  SEMIANNUAL: { label: "Semestriel", months: 6 },
  ANNUAL: { label: "Annuel", months: 12 },
}

export const SUBSCRIPTION_STATUSES: Record<string, { label: string; tone: "success" | "info" | "warning" | "danger" }> = {
  ACTIVE: { label: "Actif", tone: "success" },
  PAUSED: { label: "Suspendu", tone: "warning" },
  CANCELLED: { label: "Résilié", tone: "danger" },
  ENDED: { label: "Terminé", tone: "info" },
}

// Mode de facturation d'un abonnement
// PREPAID : le client paie d'avance ; chaque réabonnement payé crée sa facture, validée et déjà réglée (justificatif).
//   nextBillingDate = début de la première période non payée = date du prochain réabonnement.
// POSTPAID : la facture de chaque période est générée à son début, le paiement vient ensuite (délai de paiement).
export type BillingMode = "PREPAID" | "POSTPAID"
export const BILLING_MODES: Record<BillingMode, { label: string; description: string; tone: "success" | "info" }> = {
  PREPAID: {
    label: "Payé d'avance",
    description: "Le client paie son réabonnement ; la facture est créée réglée et sert de justificatif.",
    tone: "success",
  },
  POSTPAID: {
    label: "Facture d'abord",
    description: "Une facture est générée au début de chaque période ; le client la paie dans le délai prévu.",
    tone: "info",
  },
}

export function isBillingMode(value: unknown): value is BillingMode {
  return value === "PREPAID" || value === "POSTPAID"
}

export function intervalMonths(interval: string) {
  return BILLING_INTERVALS[interval]?.months || 1
}

// Les dates d'abonnement sont des jours calendaires, stockés à minuit UTC
export function toDay(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
}

export function today() {
  const now = new Date()
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
}

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 86_400_000)
}

// Ajoute des mois en gardant le jour d'ancrage (31 janv. + 1 mois = 28/29 févr.)
export function addMonths(date: Date, months: number) {
  const y = date.getUTCFullYear()
  const m = date.getUTCMonth() + months
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
  return new Date(Date.UTC(y, m, Math.min(date.getUTCDate(), lastDay)))
}

// Période n (0 = première) : toujours calculée depuis la date de début, sans dérive
export function billingPeriod(startDate: Date, interval: string, cycle: number) {
  const months = intervalMonths(interval)
  const start = addMonths(toDay(startDate), cycle * months)
  const next = addMonths(toDay(startDate), (cycle + 1) * months)
  return { start, end: addDays(next, -1), next }
}

// Abonnement payé d'avance : dernier jour couvert (fin de la période cyclesDone - 1), null si rien n'est réglé.
// Les périodes sautées pendant une suspension comptent dans cyclesDone : elles sont incluses.
export function paidThrough(sub: { startDate: Date; interval: string; cyclesDone: number }): Date | null {
  if (!Number.isInteger(sub.cyclesDone) || sub.cyclesDone <= 0) return null
  return billingPeriod(sub.startDate, sub.interval, sub.cyclesDone - 1).end
}

// Revenu mensuel récurrent (HT) d'un abonnement
export function monthlyValue(sub: { quantity: number; unitPrice: number; interval: string }) {
  return round2(sub.quantity * sub.unitPrice / intervalMonths(sub.interval))
}

export const formatDay = (d: Date | null | undefined) =>
  d ? d.toLocaleDateString("fr-FR", { timeZone: "UTC" }) : "—"

// Facture d'abonnement annulée dont la période peut être refacturée (rebillCancelledInvoice).
// periodStart est vidé dès qu'une facture de remplacement est créée, et la contrainte unique
// (subscriptionId, periodStart) garantit qu'aucune autre facture n'occupe la période tant qu'il est rempli.
// subscriptionId est vidé quand l'abonnement est supprimé.
export function canRebill(invoice: { status: string; subscriptionId: string | null; periodStart: Date | null }) {
  return invoice.status === "CANCELLED" && Boolean(invoice.subscriptionId) && Boolean(invoice.periodStart)
}

// Données d'un abonnement payé d'avance pour le formulaire « Enregistrer un réabonnement »
export function toRenewable(
  sub: { id: string; reference: string; planName: string; interval: string; startDate: Date; endDate: Date | null; cyclesDone: number; nextBillingDate: Date | null; quantity: number; unitPrice: number; taxRate: number; customer?: { name: string } | null },
  taxEnabled: boolean,
) {
  const day = (d: Date) => d.toISOString().slice(0, 10)
  let maxPeriods: number | null = null
  if (sub.endDate) {
    maxPeriods = 0
    const end = toDay(sub.endDate)
    while (maxPeriods < 24 && billingPeriod(sub.startDate, sub.interval, sub.cyclesDone + maxPeriods).start < end) maxPeriods++
  }
  const subtotal = round2(sub.quantity * sub.unitPrice)
  const tax = taxEnabled ? round2(subtotal * sub.taxRate / 100) : 0
  return {
    id: sub.id,
    label: `${sub.customer?.name ? `${sub.customer.name} — ` : ""}${sub.planName} (${sub.reference})`,
    periodTotal: round2(subtotal + tax),
    interval: sub.interval,
    startDate: day(sub.startDate),
    cyclesDone: sub.cyclesDone,
    nextBillingDate: day(sub.nextBillingDate ?? billingPeriod(sub.startDate, sub.interval, sub.cyclesDone).start),
    maxPeriods,
  }
}
