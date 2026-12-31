"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db"
import { getActiveCompanyId, getAdminCompanyId } from "@/lib/session"
import { sealSecret } from "@/lib/secret-box"
import { isSimulation } from "@/lib/payments/pawapay"
import { newPayToken, payLinkUrl, publicBaseUrl, reconcilePendingPayments, refreshInvoicePayments } from "@/lib/payments/online"

type Result = { ok: true; message?: string } | { ok: false; error: string }

/** Réglages du compte marchand de l'entreprise (le jeton n'est jamais renvoyé) */
export async function getGatewaySettings() {
  const companyId = await getAdminCompanyId()
  if (!companyId) return null
  const config = await prisma.paymentGatewayConfig.findUnique({
    where: { companyId },
    select: { enabled: true, environment: true, updatedAt: true },
  })
  return {
    enabled: config?.enabled ?? false,
    environment: config?.environment === "PRODUCTION" ? "PRODUCTION" : "SANDBOX",
    hasToken: Boolean(config),
    updatedAt: config?.updatedAt ?? null,
    callbackUrl: `${publicBaseUrl()}/api/payments/pawapay/callback`,
    simulation: isSimulation(),
  }
}

export async function saveGatewaySettings(formData: FormData): Promise<Result> {
  const companyId = await getAdminCompanyId()
  if (!companyId) return { ok: false, error: "Réservé aux administrateurs de l'entreprise" }

  const environment = formData.get("environment") === "PRODUCTION" ? "PRODUCTION" : "SANDBOX"
  const token = String(formData.get("token") || "").trim()
  const enabled = formData.get("enabled") === "on"
  if (token.length > 4000 || /\s/.test(token)) return { ok: false, error: "Clé d'API invalide" }

  const existing = await prisma.paymentGatewayConfig.findUnique({ where: { companyId }, select: { id: true } })
  if (!existing && !token) return { ok: false, error: "Collez la clé d'API de votre compte pawaPay" }

  await prisma.paymentGatewayConfig.upsert({
    where: { companyId },
    create: { companyId, environment, enabled, tokenEncrypted: sealSecret(token) },
    update: { environment, enabled, ...(token ? { tokenEncrypted: sealSecret(token) } : {}) },
  })
  revalidatePath("/settings/paiement-en-ligne")
  return { ok: true, message: !enabled ? "Réglages enregistrés (paiement en ligne désactivé)" : environment === "SANDBOX" ? "Paiement en ligne activé en mode test" : "Paiement en ligne activé" }
}

/**
 * Le paiement en ligne est-il activé pour l'entreprise connectée ?
 * Avec invoiceId : vérifie d'abord les paiements en ligne restés en attente sur cette facture.
 */
export async function isOnlinePaymentEnabled(invoiceId?: string) {
  const companyId = await getActiveCompanyId()
  if (!companyId) return false
  const config = await prisma.paymentGatewayConfig.findUnique({ where: { companyId }, select: { enabled: true } })
  if (config && invoiceId) await refreshInvoicePayments(companyId, invoiceId)
  return Boolean(config?.enabled)
}

/** Lien de paiement d'une facture de l'entreprise connectée (créé au premier appel, ensuite toujours le même) */
export async function getInvoicePayLink(invoiceId: string): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, companyId, status: { in: ["SENT", "PARTIALLY_PAID"] } },
    select: { id: true, source: true },
  })
  if (!invoice || invoice.source === "POS") return { ok: false, error: "Cette facture ne peut pas être payée en ligne" }

  const existing = await prisma.payLink.findUnique({ where: { invoiceId: invoice.id } })
  if (existing) {
    if (existing.companyId !== companyId) return { ok: false, error: "Non autorisé" }
    return { ok: true, url: payLinkUrl(existing.token) }
  }
  try {
    const link = await prisma.payLink.create({ data: { companyId, kind: "INVOICE", invoiceId: invoice.id, token: newPayToken() } })
    return { ok: true, url: payLinkUrl(link.token) }
  } catch {
    // Deux clics simultanés : le lien vient d'être créé par l'autre
    const link = await prisma.payLink.findUnique({ where: { invoiceId: invoice.id } })
    return link && link.companyId === companyId ? { ok: true, url: payLinkUrl(link.token) } : { ok: false, error: "Lien indisponible, réessayez" }
  }
}

/** Derniers paiements en ligne de l'entreprise, pour le suivi */
export async function getOnlinePayments() {
  const companyId = await getAdminCompanyId()
  if (!companyId) return []
  await reconcilePendingPayments(companyId, 10)
  const payments = await prisma.onlinePayment.findMany({
    where: { companyId },
    orderBy: { createdAt: "desc" },
    take: 50,
  })
  const invoiceIds = [...new Set(payments.map(p => p.invoiceId).filter((id): id is string => Boolean(id)))]
  const invoices = await prisma.invoice.findMany({ where: { id: { in: invoiceIds }, companyId }, select: { id: true, reference: true } })
  const refs = new Map(invoices.map(i => [i.id, i.reference]))
  const subIds = [...new Set(payments.map(p => p.subscriptionId).filter((id): id is string => Boolean(id)))]
  const subs = await prisma.subscription.findMany({ where: { id: { in: subIds }, companyId }, select: { id: true, reference: true } })
  const subRefs = new Map(subs.map(x => [x.id, x.reference]))
  return payments.map(p => ({
    id: p.id, createdAt: p.createdAt, phone: p.phone, amount: p.amount, currency: p.currency, status: p.status,
    message: p.message, channel: p.channel, providerReference: p.providerReference, orderNumber: p.orderNumber,
    operator: p.operator, environment: p.environment, provider: p.provider,
    invoiceId: p.invoiceId, invoiceReference: p.invoiceId ? refs.get(p.invoiceId) ?? null : null,
    subscriptionId: p.subscriptionId, subscriptionReference: p.subscriptionId ? subRefs.get(p.subscriptionId) ?? null : null, periods: p.periods,
  }))
}

/** Lien de paiement du réabonnement d'un abonnement payé d'avance de l'entreprise connectée */
export async function getSubscriptionPayLink(subscriptionId: string): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const sub = await prisma.subscription.findFirst({
    where: { id: subscriptionId, companyId, status: "ACTIVE", billingMode: "PREPAID" },
    select: { id: true },
  })
  if (!sub) return { ok: false, error: "Seul un abonnement actif payé d'avance peut être réglé en ligne" }

  const existing = await prisma.payLink.findUnique({ where: { subscriptionId: sub.id } })
  if (existing) {
    if (existing.companyId !== companyId) return { ok: false, error: "Non autorisé" }
    return { ok: true, url: payLinkUrl(existing.token) }
  }
  try {
    const link = await prisma.payLink.create({ data: { companyId, kind: "SUBSCRIPTION", subscriptionId: sub.id, token: newPayToken() } })
    return { ok: true, url: payLinkUrl(link.token) }
  } catch {
    const link = await prisma.payLink.findUnique({ where: { subscriptionId: sub.id } })
    return link && link.companyId === companyId ? { ok: true, url: payLinkUrl(link.token) } : { ok: false, error: "Lien indisponible, réessayez" }
  }
}
