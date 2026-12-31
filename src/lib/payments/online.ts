import { randomBytes, randomUUID } from "crypto"
import { prisma } from "@/lib/db"
import { openSecret } from "@/lib/secret-box"
import { invoiceTotals, round2 } from "@/lib/invoicing"
import { billingPeriod, paidThrough, toDay } from "@/lib/billing"
import { renewPrepaidTx } from "@/lib/billing-run"
import { recordInvoicePaymentTx } from "@/lib/accounting"
import { MOBILE_MONEY_CURRENCIES, chargeAmount, checkDeposit, customerMessage, isDrcProvider, isSimulation, requestDeposit, type PawaPayCredential, type PawaPayEnvironment } from "@/lib/payments/pawapay"

/*
 * Paiement en ligne par mobile money.
 * L'entreprise envoie à son client un lien public (/payer/<token>). Le client saisit son numéro,
 * reçoit la demande de paiement sur son téléphone et la valide avec son code. L'argent arrive sur
 * le compte pawaPay de l'entreprise (clé d'API dans Paramètres > Paiement en ligne).
 * Le paiement n'est enregistré dans l'ERP qu'après vérification auprès du prestataire.
 */

export const PAYMENT_STATES = {
  PENDING: { label: "En attente", tone: "warning" },
  SUCCEEDED: { label: "Payé", tone: "success" },
  FAILED: { label: "Échoué", tone: "danger" },
  UNMATCHED: { label: "Payé, à régulariser", tone: "danger" },
  TEST: { label: "Test réussi (non encaissé)", tone: "info" },
} as const

const MAX_ATTEMPTS_PER_LINK_HOUR = 10
const MAX_ATTEMPTS_PER_PHONE_HOUR = 3
// Durée pendant laquelle une demande peut encore être validée sur le téléphone : pas de nouvelle demande avant
const PENDING_LOCK_MS = 4 * 60_000
// Au-delà, une tentative jamais confirmée est considérée comme échouée
const EXPIRY_MS = 3 * 24 * 3600_000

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

/** Numéro congolais au format attendu par pawaPay : 243 suivi de 9 chiffres */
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

/** Clé pawaPay de l'entreprise, seulement si le paiement en ligne est activé */
export async function getGatewayCredential(companyId: string): Promise<PawaPayCredential | null> {
  const config = await prisma.paymentGatewayConfig.findUnique({ where: { companyId } })
  if (!config?.enabled) return null
  const environment: PawaPayEnvironment = config.environment === "PRODUCTION" ? "PRODUCTION" : "SANDBOX"
  if (isSimulation()) return { token: "simulation", environment }
  try {
    return { token: openSecret(config.tokenEncrypted), environment }
  } catch {
    // Clé de chiffrement changée : l'entreprise doit ressaisir sa clé (la valeur n'est jamais journalisée)
    console.error("Paiement en ligne : clé pawaPay illisible pour l'entreprise", companyId)
    return null
  }
}

/** Ce que le client voit sur la page de paiement */
export type PublicPayView =
  | { state: "INVALID" }
  | {
      state: "PAYABLE" | "PAID" | "UNAVAILABLE"
      kind: "INVOICE" | "SUBSCRIPTION"
      companyName: string
      customerName: string | null
      reference: string
      description: string
      /** Facture : reste à payer. Réabonnement : prix d'une période (TTC) */
      amount: number
      currency: string
      reason?: string
      simulation: boolean
      /** Compte pawaPay en environnement de test : aucun argent réel */
      sandbox: boolean
      /** Réabonnement : périodes payables en une fois, libellé de la périodicité, dates */
      maxPeriods?: number
      intervalLabel?: string
      paidThrough?: string | null
      nextRenewal?: string | null
    }

const MAX_ONLINE_PERIODS = 12
const INTERVAL_LABELS: Record<string, string> = { MONTHLY: "mois", QUARTERLY: "trimestre", SEMIANNUAL: "semestre", ANNUAL: "année" }
const day = (d: Date | null | undefined) => (d ? d.toLocaleDateString("fr-FR", { timeZone: "UTC" }) : null)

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

/** Prix TTC d'une période d'abonnement, calculé comme la facture qu'émettra le réabonnement */
function periodTotal(sub: { quantity: number; unitPrice: number; taxRate: number }, taxEnabled: boolean) {
  return invoiceTotals([{ quantity: sub.quantity, unitPrice: sub.unitPrice, taxRate: taxEnabled ? sub.taxRate : 0 }]).total
}

/** Nombre de périodes encore réglables avant la date de fin (MAX_ONLINE_PERIODS au plus) */
function payablePeriods(sub: { startDate: Date; interval: string; cyclesDone: number; endDate: Date | null; nextBillingDate: Date | null }) {
  if (!sub.nextBillingDate) return 0
  if (!sub.endDate) return MAX_ONLINE_PERIODS
  const end = toDay(sub.endDate)
  let max = 0
  while (max < MAX_ONLINE_PERIODS && billingPeriod(sub.startDate, sub.interval, sub.cyclesDone + max).start < end) max++
  return max
}

async function subscriptionForLink(link: { companyId: string; subscriptionId: string | null }) {
  if (!link.subscriptionId) return null
  return prisma.subscription.findFirst({
    where: { id: link.subscriptionId, companyId: link.companyId },
    select: {
      id: true, reference: true, planName: true, status: true, billingMode: true, interval: true, quantity: true,
      unitPrice: true, taxRate: true, startDate: true, endDate: true, nextBillingDate: true, cyclesDone: true,
      customer: { select: { name: true } },
    },
  })
}

export async function getPublicPayView(token: string): Promise<PublicPayView> {
  const link = await findLink(token)
  if (!link) return { state: "INVALID" }
  const [company, credential] = await Promise.all([
    prisma.company.findUnique({ where: { id: link.companyId }, select: { name: true, currency: true, taxEnabled: true } }),
    getGatewayCredential(link.companyId),
  ])
  if (!company) return { state: "INVALID" }

  if (link.kind === "SUBSCRIPTION") {
    const sub = await subscriptionForLink(link)
    if (!sub) return { state: "INVALID" }
    const max = payablePeriods(sub)
    const base = {
      kind: "SUBSCRIPTION" as const,
      companyName: company.name,
      customerName: sub.customer?.name ?? null,
      reference: sub.reference,
      description: `Abonnement ${sub.planName || sub.reference}`,
      amount: periodTotal(sub, company.taxEnabled !== false),
      currency: company.currency || "CDF",
      simulation: isSimulation(),
      sandbox: credential?.environment === "SANDBOX",
      maxPeriods: max,
      intervalLabel: INTERVAL_LABELS[sub.interval] || "période",
      paidThrough: day(paidThrough(sub)),
      nextRenewal: day(sub.nextBillingDate),
    }
    const unavailable = (reason: string) => ({ ...base, state: "UNAVAILABLE" as const, reason })
    if (sub.status !== "ACTIVE" || sub.billingMode !== "PREPAID") return unavailable("Cet abonnement ne peut pas être payé en ligne pour le moment. Contactez l'entreprise.")
    if (max < 1) return unavailable("Il ne reste aucune période à payer pour cet abonnement.")
    if (base.amount <= 0) return unavailable("Cet abonnement n'a pas de montant à payer.")
    if (!MOBILE_MONEY_CURRENCIES.includes(base.currency)) return unavailable(`Le paiement mobile money n'accepte que les francs congolais et les dollars (abonnement en ${base.currency}).`)
    if (!credential) return unavailable("Le paiement en ligne n'est pas activé par l'entreprise pour le moment.")
    return { ...base, state: "PAYABLE" }
  }

  if (link.kind !== "INVOICE") return { state: "INVALID" }
  const invoice = await invoiceForLink(link)
  if (!invoice) return { state: "INVALID" }

  const balance = round2(invoice.total - invoice.amountPaid)
  const period = invoice.periodStart && invoice.periodEnd
    ? ` · période du ${day(invoice.periodStart)} au ${day(invoice.periodEnd)}`
    : ""
  const base = {
    kind: "INVOICE" as const,
    companyName: company.name,
    customerName: invoice.customer?.name ?? null,
    reference: invoice.reference,
    description: `Facture ${invoice.reference}${period}`,
    currency: invoice.currency,
    simulation: isSimulation(),
    sandbox: credential?.environment === "SANDBOX",
  }
  if (invoice.status === "PAID") return { ...base, state: "PAID", amount: invoice.total }
  const unavailable = (reason: string) => ({ ...base, state: "UNAVAILABLE" as const, amount: balance, reason })
  if (!["SENT", "PARTIALLY_PAID"].includes(invoice.status) || invoice.source === "POS" || balance <= 0) {
    return unavailable("Cette facture ne peut plus être payée en ligne. Contactez l'entreprise.")
  }
  if (!MOBILE_MONEY_CURRENCIES.includes(invoice.currency)) {
    return unavailable(`Le paiement mobile money n'accepte que les francs congolais et les dollars (facture en ${invoice.currency}).`)
  }
  if (!credential) return unavailable("Le paiement en ligne n'est pas activé par l'entreprise pour le moment.")
  return { ...base, state: "PAYABLE", amount: balance }
}

type StartResult = { ok: true; paymentId: string } | { ok: false; error: string }

/** operator : opérateur choisi par le client ; periods : réabonnement seulement, nombre de périodes payées d'un coup */
export async function startLinkPayment(token: string, rawPhone: string, operator: string, periods = 1): Promise<StartResult> {
  const phone = normalizeDrcPhone(rawPhone)
  if (!phone) return { ok: false, error: "Numéro invalide. Exemple : 081 234 5678" }
  if (!isDrcProvider(operator)) return { ok: false, error: "Choisissez votre opérateur : M-Pesa, Orange Money ou Airtel Money" }

  const link = await findLink(token)
  if (!link || (link.kind === "INVOICE" ? !link.invoiceId : link.kind !== "SUBSCRIPTION" || !link.subscriptionId)) {
    return { ok: false, error: "Lien de paiement invalide" }
  }

  // Demande précédente peut-être déjà validée sur le téléphone : la vérifier avant d'en lancer une autre
  const open = await prisma.onlinePayment.findMany({
    where: { linkId: link.id, status: "PENDING", createdAt: { gte: new Date(Date.now() - PENDING_LOCK_MS) } },
    select: { id: true },
  })
  for (const p of open) await refreshOnlinePayment(p.id)

  const view = await getPublicPayView(token)
  if (view.state !== "PAYABLE") return { ok: false, error: view.state === "INVALID" ? "Lien de paiement invalide" : view.state === "PAID" ? "Cette facture est déjà payée" : view.reason || "Paiement indisponible" }
  const credential = await getGatewayCredential(link.companyId)
  if (!credential) return { ok: false, error: "Le paiement en ligne n'est pas activé" }

  // Montant fixé par le serveur : reste dû de la facture, ou prix d'une période × nombre de périodes
  let amountDue = view.amount
  let expectedCycles: number | null = null
  if (view.kind === "SUBSCRIPTION") {
    if (!Number.isInteger(periods) || periods < 1 || periods > (view.maxPeriods ?? 0)) return { ok: false, error: "Nombre de périodes invalide" }
    amountDue = round2(view.amount * periods)
    const sub = await prisma.subscription.findFirst({ where: { id: link.subscriptionId!, companyId: link.companyId }, select: { cyclesDone: true } })
    if (!sub) return { ok: false, error: "Lien de paiement invalide" }
    expectedCycles = sub.cyclesDone
  }

  const amount = chargeAmount(amountDue, view.currency, operator)
  const now = Date.now()
  // L'identifiant de la tentative sert de depositId chez pawaPay (UUID v4)
  const id = randomUUID()
  const reference = `${view.reference}-${id.slice(0, 8)}`
  // Création atomique : verrou sur le lien, une seule demande en attente à la fois
  const created = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "PayLink" WHERE id = ${link.id} FOR UPDATE`
    const pending = await tx.onlinePayment.findFirst({
      where: { linkId: link.id, status: "PENDING", createdAt: { gte: new Date(now - PENDING_LOCK_MS) } },
      select: { id: true, phone: true },
    })
    if (pending) {
      return pending.phone === phone
        ? { ok: true as const, paymentId: pending.id, existing: true }
        : { ok: false as const, error: "Une demande de paiement est déjà en cours. Validez-la sur le téléphone, ou patientez quelques minutes." }
    }
    const since = new Date(now - 3600_000)
    const [perLink, perPhone] = await Promise.all([
      tx.onlinePayment.count({ where: { linkId: link.id, createdAt: { gte: since } } }),
      tx.onlinePayment.count({ where: { phone, createdAt: { gte: since } } }),
    ])
    if (perLink >= MAX_ATTEMPTS_PER_LINK_HOUR || perPhone >= MAX_ATTEMPTS_PER_PHONE_HOUR) {
      return { ok: false as const, error: "Trop de tentatives. Réessayez dans une heure ou contactez l'entreprise." }
    }
    await tx.onlinePayment.create({
      data: {
        id, companyId: link.companyId, linkId: link.id, invoiceId: link.invoiceId, subscriptionId: link.subscriptionId,
        periods: view.kind === "SUBSCRIPTION" ? periods : null, expectedCycles,
        provider: isSimulation() ? "SIMULATION" : "PAWAPAY", environment: credential.environment, operator,
        phone, amount, amountDue, currency: view.currency, reference, orderNumber: id,
      },
    })
    return { ok: true as const, paymentId: id, existing: false }
  })
  if (!created.ok) return created
  if (created.existing) return { ok: true, paymentId: created.paymentId }

  const company = await prisma.company.findUnique({ where: { id: link.companyId }, select: { name: true } })
  const sent = await requestDeposit(credential, {
    depositId: id, phone, provider: operator, amount, currency: view.currency, reference,
    message: customerMessage(company?.name || ""),
  })
  if (sent.state === "REJECTED") {
    await prisma.onlinePayment.update({ where: { id }, data: { status: "FAILED", message: sent.error.slice(0, 300) } })
    return { ok: false, error: sent.error }
  }
  // ACCEPTED, ou réponse incertaine (erreur réseau) : la consultation par depositId tranchera
  return { ok: true, paymentId: id }
}

export type PaymentStatusView = { status: keyof typeof PAYMENT_STATES; message: string | null; amount: number; currency: string; nextRenewal?: string | null }

// Messages montrés au client : jamais le détail interne (erreurs comptables, écarts de montant)
const PUBLIC_MESSAGES: Record<string, string | null> = {
  PENDING: null,
  SUCCEEDED: null,
  FAILED: "Le paiement n'a pas abouti (refusé, annulé ou délai dépassé).",
  UNMATCHED: null,
  TEST: null,
}

function publicView(p: { status: string; amount: number; currency: string }): PaymentStatusView {
  return { status: p.status as PaymentStatusView["status"], message: PUBLIC_MESSAGES[p.status] ?? null, amount: p.amount, currency: p.currency }
}

/**
 * Interroge le prestataire pour une tentative encore en attente, et enregistre le paiement s'il est confirmé.
 * Appelé par la page de paiement (qui patiente), par le rappel du prestataire, par les écrans de suivi
 * et par la tâche de rattrapage : idempotent.
 */
export async function refreshOnlinePayment(paymentId: string): Promise<PaymentStatusView | null> {
  const payment = await prisma.onlinePayment.findUnique({ where: { id: paymentId } })
  if (!payment) return null
  if (payment.status !== "PENDING") return publicView(payment)

  const reread = async () => publicView((await prisma.onlinePayment.findUnique({ where: { id: payment.id } }))!)
  // Tentative trop ancienne : le prestataire n'a jamais confirmé
  if (Date.now() - payment.createdAt.getTime() > EXPIRY_MS) {
    await prisma.onlinePayment.updateMany({ where: { id: payment.id, status: "PENDING" }, data: { status: "FAILED", message: "Expirée : aucune confirmation du prestataire" } })
    return reread()
  }
  if (!payment.orderNumber) return publicView(payment)
  // Tentative faite avec un autre environnement pawaPay (test / production) que celui réglé maintenant : pas de vérification croisée
  // Une tentative simulée n'est jamais vérifiée hors simulation (et inversement)
  if ((payment.provider === "SIMULATION") !== isSimulation()) return publicView(payment)

  const credential = await getGatewayCredential(payment.companyId)
  if (!credential) return publicView(payment)

  if (payment.provider !== "SIMULATION" && payment.environment !== credential.environment) return publicView(payment)

  const expectedReference = payment.reference || ""
  const result = await checkDeposit(credential, payment.orderNumber, {
    amount: payment.amount, currency: payment.currency, reference: expectedReference, phone: payment.phone, createdAt: payment.createdAt,
  })
  // Toujours en attente : on note l'heure de la vérification (le rattrapage passe d'abord aux autres)
  const touch = () => prisma.onlinePayment.updateMany({ where: { id: payment.id, status: "PENDING" }, data: { updatedAt: new Date() } })
  if (result.state === "PENDING") { await touch(); return publicView(payment) }
  if (result.state === "NOT_FOUND") {
    // Demande jamais arrivée chez pawaPay (coupure réseau à l'envoi) : échec après quelques minutes
    if (Date.now() - payment.createdAt.getTime() > 10 * 60_000) {
      await prisma.onlinePayment.updateMany({ where: { id: payment.id, status: "PENDING" }, data: { status: "FAILED", message: "Demande inconnue du prestataire" } })
      return reread()
    }
    await touch()
    return publicView(payment)
  }

  if (result.state === "FAILED") {
    await prisma.onlinePayment.updateMany({ where: { id: payment.id, status: "PENDING" }, data: { status: "FAILED", message: result.message.slice(0, 300) } })
    return reread()
  }

  // Le prestataire confirme : vérifier qu'il s'agit bien de notre demande, pour le montant demandé
  const paid = round2(result.amount)
  const due = round2(payment.amountDue ?? payment.amount)
  // Référence obligatoire hors simulation : elle prouve que la transaction confirmée est bien notre demande
  const mismatch =
    result.currency !== payment.currency ||
    paid !== round2(payment.amount) ||
    result.reference !== expectedReference
  const confirmedAt = new Date()
  const simulated = payment.provider === "SIMULATION"

  for (let attempt = 0; attempt < 2; attempt++) {
    const outcome = await prisma.$transaction(async (tx) => {
      // Réservation : un seul appel (page, rappel ou rattrapage) enregistre le paiement
      const claimed = await tx.onlinePayment.updateMany({
        where: { id: payment.id, status: "PENDING" },
        data: { status: "SUCCEEDED", confirmedAt, providerReference: result.providerReference, channel: result.channel },
      })
      if (claimed.count === 0) return "done"
      if (mismatch) {
        await tx.onlinePayment.update({ where: { id: payment.id }, data: { status: "UNMATCHED", message: `Montant confirmé différent : ${result.amount} ${result.currency} pour ${payment.amount} ${payment.currency} demandés` } })
        return "done"
      }
      // Compte pawaPay en mode test : aucun argent réel, donc rien n'est enregistré sur les factures ni l'abonnement
      if (!simulated && payment.environment === "SANDBOX") {
        await tx.onlinePayment.update({ where: { id: payment.id }, data: { status: "TEST", message: "Paiement de test pawaPay : rien n'est encaissé" } })
        return "done"
      }
      const providerRef = `${simulated ? "SIMULATION" : "pawaPay"} ${result.providerReference || payment.orderNumber}`.slice(0, 190)
      // Point de sauvegarde : si l'encaissement échoue, la tentative reste marquée « à régulariser »
      await tx.$executeRaw`SAVEPOINT online_payment`

      if (payment.subscriptionId) {
        // Réabonnement payé d'avance : factures des périodes payées, validées et réglées, prochaine date avancée
        try {
          const periods = payment.periods ?? 0
          if (!Number.isInteger(periods) || periods < 1) throw new Error("Nombre de périodes manquant")
          const renewed = await renewPrepaidTx(tx, payment.companyId, payment.subscriptionId, {
            periods, method: "MOBILE_MONEY", date: confirmedAt, reference: providerRef,
            expectedCyclesDone: payment.expectedCycles ?? undefined,
          })
          // Le prix a pu changer entre la demande et la confirmation : les factures doivent égaler la somme payée
          const invoices = await tx.invoice.findMany({ where: { id: { in: renewed.invoices.map(i => i.invoiceId) }, companyId: payment.companyId }, select: { total: true, currency: true } })
          const billed = round2(invoices.reduce((sum, i) => sum + i.total, 0))
          if (invoices.length !== periods || invoices.some(i => i.currency !== payment.currency) || billed !== due) {
            throw new Error(`les factures du réabonnement (${billed} ${invoices[0]?.currency ?? ""}) ne correspondent pas au montant payé`)
          }
          await tx.onlinePayment.update({
            where: { id: payment.id },
            data: {
              invoiceId: renewed.invoices[0]?.invoiceId ?? null,
              message: `Réabonnement enregistré (${renewed.invoices.map(i => i.reference).join(", ")})${renewed.nextBillingDate ? `, prochain le ${day(renewed.nextBillingDate)}` : ""}`.slice(0, 300),
            },
          })
          return "done"
        } catch (e) {
          await tx.$executeRaw`ROLLBACK TO SAVEPOINT online_payment`
          const message = (e as Error).message
          if (attempt === 0 && /modifiée? entre-temps/.test(message)) throw new RetryOnce()
          await tx.onlinePayment.update({ where: { id: payment.id }, data: { status: "UNMATCHED", message: `Payé, mais réabonnement non enregistré : ${message}`.slice(0, 300) } })
          return "done"
        }
      }

      if (!payment.invoiceId) {
        await tx.onlinePayment.update({ where: { id: payment.id }, data: { status: "UNMATCHED", message: "Paiement reçu sans facture associée" } })
        return "done"
      }
      try {
        const recorded = await recordInvoicePaymentTx(tx, payment.companyId, payment.invoiceId, {
          amount: due, method: "MOBILE_MONEY", date: confirmedAt, reference: providerRef,
        })
        await tx.onlinePayment.update({ where: { id: payment.id }, data: { invoicePaymentId: recorded.paymentId, message: "Encaissement enregistré sur la facture" } })
        return "done"
      } catch (e) {
        await tx.$executeRaw`ROLLBACK TO SAVEPOINT online_payment`
        const message = (e as Error).message
        // Encaissement manuel au même instant : conflit passager, on recommence une fois
        if (attempt === 0 && /modifiée? entre-temps/.test(message)) throw new RetryOnce()
        await tx.onlinePayment.update({ where: { id: payment.id }, data: { status: "UNMATCHED", message: `Payé, mais non enregistré sur la facture : ${message}`.slice(0, 300) } })
        return "done"
      }
    }, { timeout: 30_000 }).catch((e) => {
      if (e instanceof RetryOnce) return "retry"
      throw e
    })
    if (outcome === "done") break
  }
  return reread()
}

class RetryOnce extends Error {}

/** Statut d'une tentative vu depuis la page publique : la tentative doit appartenir au lien */
export async function getPublicPaymentStatus(token: string, paymentId: string) {
  const link = await findLink(token)
  if (!link) return null
  const payment = await prisma.onlinePayment.findFirst({ where: { id: paymentId, linkId: link.id }, select: { id: true } })
  if (!payment) return null
  return refreshOnlinePayment(payment.id)
}

/** Rappel de pawaPay : son contenu n'est pas pris pour vrai, il sert seulement à déclencher la vérification */
export async function handleProviderCallback(depositId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(depositId)) return
  const payment = await prisma.onlinePayment.findUnique({ where: { orderNumber: depositId }, select: { id: true, status: true } })
  if (payment?.status === "PENDING") await refreshOnlinePayment(payment.id)
}

/** Vérifie les tentatives restées en attente (page fermée, rappel perdu), d'une entreprise ou de toutes */
export async function reconcilePendingPayments(companyId?: string, limit = 20, budgetMs = 60_000) {
  const started = Date.now()
  const pending = await prisma.onlinePayment.findMany({
    where: { status: "PENDING", orderNumber: { not: null }, ...(companyId ? { companyId } : {}), createdAt: { lte: new Date(Date.now() - 30_000) } },
    // Les moins récemment vérifiées d'abord (updatedAt avance à chaque vérification)
    orderBy: { updatedAt: "asc" },
    take: limit,
    select: { id: true },
  })
  let confirmed = 0
  for (const p of pending) {
    if (Date.now() - started > budgetMs) break
    const view = await refreshOnlinePayment(p.id).catch(() => null)
    if (view && view.status !== "PENDING") confirmed++
  }
  return { checked: pending.length, settled: confirmed }
}

/** Tentatives en attente d'un lien : vérifiées à l'ouverture de la page (le client revient après avoir payé) */
export async function refreshLinkPayments(token: string) {
  const link = await findLink(token)
  if (!link) return
  const pending = await prisma.onlinePayment.findMany({ where: { linkId: link.id, status: "PENDING" }, select: { id: true }, take: 5 })
  for (const p of pending) await refreshOnlinePayment(p.id).catch(() => null)
}

/** Tentatives en attente d'une facture de l'entreprise : vérifiées à l'ouverture de la facture dans l'ERP */
export async function refreshInvoicePayments(companyId: string, invoiceId: string) {
  const pending = await prisma.onlinePayment.findMany({ where: { companyId, invoiceId, status: "PENDING" }, select: { id: true }, take: 5 })
  for (const p of pending) await refreshOnlinePayment(p.id).catch(() => null)
}
