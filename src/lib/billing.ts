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
