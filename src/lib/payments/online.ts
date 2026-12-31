import { randomBytes } from "crypto"
import { prisma } from "@/lib/db"
import { openSecret } from "@/lib/secret-box"
import { round2 } from "@/lib/invoicing"
import { recordInvoicePaymentTx } from "@/lib/invoice-payments"
import { FLEXPAY_CURRENCIES, checkPayment, isSimulation, requestMobilePayment, type FlexPayCredential } from "@/lib/payments/flexpay"

/*
 * Paiement en ligne par mobile money.
 * L'entreprise envoie à son client un lien public (/payer/<token>). Le client saisit son numéro,
 * reçoit la demande de paiement sur son téléphone et la valide avec son code. L'argent arrive sur
 * le compte marchand FlexPay de l'entreprise (identifiants dans Paramètres > Paiement en ligne).
 * Le paiement n'est enregistré dans l'ERP qu'après vérification auprès du prestataire.
 */

export const PAYMENT_STATES = {
  PENDING: { label: "En attente", tone: "warning" },
  SUCCEEDED: { label: "Payé", tone: "success" },
  FAILED: { label: "Échoué", tone: "danger" },
  UNMATCHED: { label: "Payé, à régulariser", tone: "danger" },
} as const

const MAX_ATTEMPTS_PER_HOUR = 10
const RETRY_DELAY_MS = 45_000

export function newPayToken() {
  return randomBytes(24).toString("base64url")
}

/** Adresse publique de l'ERP (NEXTAUTH_URL), sans barre finale */
export function publicBaseUrl() {
  return (process.env.NEXTAUTH_URL || "http://localhost:3000").replace(/\/+$/, "")
}

export function payLinkUrl(token: string) {
  return `${publicBaseUrl()}/payer/${token}`
}

/** Numéro congolais au format attendu par FlexPay : 243 suivi de 9 chiffres */
export function normalizeDrcPhone(raw: string): string | null {
  let digits = (raw || "").replace(/[^\d]/g, "")
  if (digits.startsWith("00")) digits = digits.slice(2)
  if (digits.startsWith("243")) digits = digits.slice(3)
  if (digits.startsWith("0")) digits = digits.slice(1)
  return /^[1-9]\d{8}$/.test(digits) ? `243${digits}` : null
}

export function maskPhone(phone: string) {
  return phone.length > 6 ? `+${phone.slice(0, 3)} ••• ••${phone.slice(-3)}` : phone
}

/** Identifiants FlexPay de l'entreprise, seulement si le paiement en ligne est activé */
export async function getGatewayCredential(companyId: string): Promise<FlexPayCredential | null> {
  const config = await prisma.paymentGatewayConfig.findUnique({ where: { companyId } })
  if (!config?.enabled) return null
  if (isSimulation()) return { merchant: config.merchantCode, token: "simulation" }
  try {
    return { merchant: config.merchantCode, token: openSecret(config.tokenEncrypted) }
  } catch {
    return null
  }
}

/** Ce que le client voit sur la page de paiement */
export type PublicPayView =
  | { state: "INVALID" }
  | {
      state: "PAYABLE" | "PAID" | "UNAVAILABLE"
      companyName: string
      customerName: string | null
      reference: string
      description: string
      amount: number
      currency: string
      reason?: string
      simulation: boolean
    }

async function findLink(token: string) {
  if (!token || token.length > 64) return null
  return prisma.payLink.findUnique({ where: { token } })
}

async function invoiceForLink(link: { companyId: string; invoiceId: string | null }) {
  if (!link.invoiceId) return null
  return prisma.invoice.findFirst({
    where: { id: link.invoiceId, companyId: link.companyId },
    select: {
      id: true, reference: true, status: true, source: true, total: true, amountPaid: true, currency: true,
      periodStart: true, periodEnd: true, customer: { select: { name: true } },
    },
  })
}

export async function getPublicPayView(token: string): Promise<PublicPayView> {
  const link = await findLink(token)
  if (!link || link.kind !== "INVOICE") return { state: "INVALID" }
  const [invoice, company, credential] = await Promise.all([
    invoiceForLink(link),
    prisma.company.findUnique({ where: { id: link.companyId }, select: { name: true } }),
    getGatewayCredential(link.companyId),
  ])
  if (!invoice || !company) return { state: "INVALID" }

  const balance = round2(invoice.total - invoice.amountPaid)
  const period = invoice.periodStart && invoice.periodEnd
    ? ` · période du ${invoice.periodStart.toLocaleDateString("fr-FR")} au ${invoice.periodEnd.toLocaleDateString("fr-FR")}`
    : ""
  const base = {
    companyName: company.name,
    customerName: invoice.customer?.name ?? null,
    reference: invoice.reference,
    description: `Facture ${invoice.reference}${period}`,
    currency: invoice.currency,
    simulation: isSimulation(),
  }
  if (invoice.status === "PAID") return { ...base, state: "PAID", amount: invoice.total }
  const unavailable = (reason: string) => ({ ...base, state: "UNAVAILABLE" as const, amount: balance, reason })
  if (!["SENT", "PARTIALLY_PAID"].includes(invoice.status) || invoice.source === "POS" || balance <= 0) {
    return unavailable("Cette facture ne peut plus être payée en ligne. Contactez l'entreprise.")
  }
  if (!FLEXPAY_CURRENCIES.includes(invoice.currency)) {
    return unavailable(`Le paiement mobile money n'accepte que les francs congolais et les dollars (facture en ${invoice.currency}).`)
  }
  if (!credential) return unavailable("Le paiement en ligne n'est pas activé par l'entreprise pour le moment.")
  return { ...base, state: "PAYABLE", amount: balance }
}

type StartResult = { ok: true; paymentId: string } | { ok: false; error: string }

export async function startInvoicePayment(token: string, rawPhone: string): Promise<StartResult> {
  const phone = normalizeDrcPhone(rawPhone)
  if (!phone) return { ok: false, error: "Numéro invalide. Exemple : 081 234 5678" }

  const link = await findLink(token)
  if (!link || link.kind !== "INVOICE" || !link.invoiceId) return { ok: false, error: "Lien de paiement invalide" }

  const view = await getPublicPayView(token)
  if (view.state !== "PAYABLE") return { ok: false, error: view.state === "INVALID" ? "Lien de paiement invalide" : view.state === "PAID" ? "Cette facture est déjà payée" : view.reason || "Paiement indisponible" }
  const credential = await getGatewayCredential(link.companyId)
  if (!credential) return { ok: false, error: "Le paiement en ligne n'est pas activé" }

  // Limites : une demande à la fois (le client attend la notification), dix par heure et par lien
  const now = Date.now()
  const recent = await prisma.onlinePayment.findMany({
    where: { linkId: link.id, createdAt: { gte: new Date(now - 3600_000) } },
    select: { id: true, status: true, phone: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  })
  const pending = recent.find(p => p.status === "PENDING" && now - p.createdAt.getTime() < RETRY_DELAY_MS)
  if (pending) {
    if (pending.phone === phone) return { ok: true, paymentId: pending.id }
    return { ok: false, error: "Une demande de paiement est déjà en cours. Patientez une minute avant d'en faire une autre." }
  }
  if (recent.length >= MAX_ATTEMPTS_PER_HOUR) return { ok: false, error: "Trop de tentatives. Réessayez dans une heure ou contactez l'entreprise." }

  const attempt = await prisma.onlinePayment.create({
    data: {
      companyId: link.companyId, linkId: link.id, invoiceId: link.invoiceId,
      phone, amount: view.amount, currency: view.currency,
    },
  })
  const reference = `${view.reference}-${attempt.id.slice(0, 8)}`
  const sent = await requestMobilePayment(credential, {
    phone, amount: view.amount, currency: view.currency, reference,
    callbackUrl: `${publicBaseUrl()}/api/payments/flexpay/callback`,
  })
  if (!sent.ok) {
    await prisma.onlinePayment.update({ where: { id: attempt.id }, data: { status: "FAILED", message: sent.error.slice(0, 300) } })
    return { ok: false, error: sent.error }
  }
  await prisma.onlinePayment.update({ where: { id: attempt.id }, data: { orderNumber: sent.orderNumber, reference } })
  return { ok: true, paymentId: attempt.id }
}

export type PaymentStatusView = { status: keyof typeof PAYMENT_STATES; message: string | null; amount: number; currency: string }

/**
 * Interroge le prestataire pour une tentative encore en attente, et enregistre le paiement s'il est confirmé.
 * Appelé par la page de paiement (qui patiente) et par le rappel du prestataire : idempotent.
 */
export async function refreshOnlinePayment(paymentId: string): Promise<PaymentStatusView | null> {
  const payment = await prisma.onlinePayment.findUnique({ where: { id: paymentId } })
  if (!payment) return null
  const view = (p: typeof payment): PaymentStatusView => ({ status: p.status as PaymentStatusView["status"], message: p.status === "PENDING" ? null : p.message, amount: p.amount, currency: p.currency })
  if (payment.status !== "PENDING" || !payment.orderNumber) return view(payment)

  const credential = await getGatewayCredential(payment.companyId)
  if (!credential) return view(payment)

  const expectedReference = payment.reference || ""
  const result = await checkPayment(credential, payment.orderNumber, { amount: payment.amount, currency: payment.currency, reference: expectedReference })
  if (result.state === "PENDING") return view(payment)

  if (result.state === "FAILED") {
    await prisma.onlinePayment.updateMany({ where: { id: payment.id, status: "PENDING" }, data: { status: "FAILED", message: result.message.slice(0, 300) } })
    return view((await prisma.onlinePayment.findUnique({ where: { id: payment.id } }))!)
  }

  // Le prestataire confirme : vérifier qu'il s'agit bien de notre demande, pour le montant demandé
  const mismatch =
    result.currency !== payment.currency ||
    round2(result.amount) < round2(payment.amount) ||
    (result.reference && expectedReference && result.reference !== expectedReference)
  const confirmedAt = new Date()

  await prisma.$transaction(async (tx) => {
    // Réservation : un seul appel (page ou rappel) enregistre le paiement
    const claimed = await tx.onlinePayment.updateMany({
      where: { id: payment.id, status: "PENDING" },
      data: { status: "SUCCEEDED", confirmedAt, providerReference: result.providerReference, channel: result.channel },
    })
    if (claimed.count === 0) return
    if (mismatch) {
      await tx.onlinePayment.update({ where: { id: payment.id }, data: { status: "UNMATCHED", message: `Montant ou devise confirmés différents : ${result.amount} ${result.currency}` } })
      return
    }
    if (!payment.invoiceId) {
      await tx.onlinePayment.update({ where: { id: payment.id }, data: { status: "UNMATCHED", message: "Paiement reçu sans facture associée" } })
      return
    }
    try {
      // Point de sauvegarde : si l'encaissement échoue, la tentative reste marquée « à régulariser »
      await tx.$executeRawUnsafe("SAVEPOINT online_payment")
      const recorded = await recordInvoicePaymentTx(tx, payment.companyId, payment.invoiceId, {
        amount: payment.amount, method: "MOBILE_MONEY", date: confirmedAt,
        reference: `FlexPay ${result.providerReference || payment.orderNumber}`.slice(0, 190),
      })
      await tx.onlinePayment.update({ where: { id: payment.id }, data: { invoicePaymentId: recorded.paymentId, message: "Encaissement enregistré sur la facture" } })
    } catch (e) {
      await tx.$executeRawUnsafe("ROLLBACK TO SAVEPOINT online_payment")
      await tx.onlinePayment.update({ where: { id: payment.id }, data: { status: "UNMATCHED", message: `Payé, mais non enregistré sur la facture : ${(e as Error).message}`.slice(0, 300) } })
    }
  }, { timeout: 30_000 })

  return view((await prisma.onlinePayment.findUnique({ where: { id: payment.id } }))!)
}

/** Statut d'une tentative vu depuis la page publique : la tentative doit appartenir au lien */
export async function getPublicPaymentStatus(token: string, paymentId: string) {
  const link = await findLink(token)
  if (!link) return null
  const payment = await prisma.onlinePayment.findFirst({ where: { id: paymentId, linkId: link.id }, select: { id: true } })
  if (!payment) return null
  return refreshOnlinePayment(payment.id)
}

/** Rappel du prestataire : son contenu n'est pas authentifié, il sert seulement à déclencher la vérification */
export async function handleProviderCallback(orderNumber: string) {
  if (!orderNumber || orderNumber.length > 100) return
  const payment = await prisma.onlinePayment.findUnique({ where: { orderNumber }, select: { id: true, status: true } })
  if (payment?.status === "PENDING") await refreshOnlinePayment(payment.id)
}
