"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { getActiveCompanyId } from "@/lib/session"
import { nextSequenceNumber } from "@/lib/accounting"
import { round2, PAYMENT_METHODS } from "@/lib/invoicing"
import { BILLING_INTERVALS, billingPeriod, formatDay, isBillingMode, today, toDay } from "@/lib/billing"
import {
  billDuePeriods, billNextPeriod, closeEndedSubscriptions, MAX_RENEW_PERIODS, rebillPeriod, renewPrepaid, renewPrepaidTx, runDueBilling,
  type RenewInput, type RenewResult,
} from "@/lib/billing-run"

type ActionResult = { ok: true; id?: string; message?: string } | { ok: false; error: string }

function revalidateBilling() {
  revalidatePath("/billing", "layout")
  revalidatePath("/finance/invoices")
  revalidatePath("/finance/dashboard")
  revalidatePath("/finance/journal")
}

const num = (v: FormDataEntryValue | null) => {
  const n = parseFloat(String(v ?? "").replace(",", "."))
  return Number.isFinite(n) ? n : NaN
}
const text = (v: FormDataEntryValue | null) => String(v ?? "").trim()
const parseDay = (v: FormDataEntryValue | null) => {
  const s = text(v)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null
  const d = new Date(`${s}T00:00:00Z`)
  return isNaN(d.getTime()) ? null : d
}

// Erreurs du métier : message affiché tel quel ; erreurs de base de données : message générique,
// détail dans les journaux du serveur
function actionError(where: string, e: unknown, fallback: string): ActionResult {
  const err = e as { name?: string; code?: string; message?: string }
  if (err?.name?.startsWith("PrismaClient")) {
    console.error(where, e)
    return { ok: false, error: fallback }
  }
  return { ok: false, error: err?.message || fallback }
}

// Paramètres d'un réabonnement payé d'avance (venus du navigateur : tout est revérifié)
function readRenewInput(input: { periods?: unknown; method?: unknown; date?: unknown; reference?: unknown; expectedCyclesDone?: unknown }): { error: string } | { data: RenewInput } {
  const periods = typeof input.periods === "string" ? Number(input.periods.trim()) : input.periods
  if (typeof periods !== "number" || !Number.isInteger(periods) || periods < 1 || periods > MAX_RENEW_PERIODS) {
    return { error: `Nombre de périodes invalide (de 1 à ${MAX_RENEW_PERIODS})` }
  }
  const method = typeof input.method === "string" ? input.method : ""
  if (!Object.prototype.hasOwnProperty.call(PAYMENT_METHODS, method)) return { error: "Mode de paiement invalide" }
  let date = today()
  if (input.date !== undefined && input.date !== null && input.date !== "") {
    const s = typeof input.date === "string" ? input.date.trim() : ""
    const d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T00:00:00Z`) : null
    // Rejette aussi les jours qui n'existent pas (2026-02-30)
    if (!d || isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) return { error: "Date de paiement invalide" }
    if (d > today()) return { error: "La date de paiement ne peut pas être dans le futur" }
    // Pas d'encaissement daté de plus d'un an : il tomberait dans un exercice déjà clos
    if (d.getTime() < today().getTime() - 366 * 86_400_000) return { error: "La date de paiement remonte à plus d'un an" }
    date = d
  }
  if (input.reference !== undefined && input.reference !== null && typeof input.reference !== "string") return { error: "Référence de paiement invalide" }
  const reference = (input.reference ?? "").trim().slice(0, 200) || null
  let expectedCyclesDone: number | undefined
  if (input.expectedCyclesDone !== undefined && input.expectedCyclesDone !== null && input.expectedCyclesDone !== "") {
    const n = typeof input.expectedCyclesDone === "string" ? Number(input.expectedCyclesDone) : input.expectedCyclesDone
    if (typeof n !== "number" || !Number.isInteger(n) || n < 0) return { error: "Formulaire invalide, rechargez la page" }
    expectedCyclesDone = n
  }
  return { data: { periods, method, date, reference, expectedCyclesDone } }
}

function renewMessage(res: RenewResult) {
  const refs = res.invoices.map(i => i.reference)
  const what = refs.length === 1 ? `facture ${refs[0]} payée` : `${refs.length} factures payées (${refs[0]} à ${refs[refs.length - 1]})`
  const next = res.nextBillingDate
    ? `prochain réabonnement le ${formatDay(res.nextBillingDate)}`
    : res.endDate ? `abonnement réglé jusqu'à sa fin (${formatDay(res.endDate)})` : "plus aucune période à régler"
  return `Réabonnement enregistré : ${what}, ${next}`
}

// ─── Lecture ─────────────────────────────────────────────────────────────────

export async function getBillingSettings() {
  const companyId = await getActiveCompanyId()
  if (!companyId) return null
  return prisma.company.findUnique({ where: { id: companyId }, select: { currency: true, defaultTaxRate: true, taxEnabled: true } })
}

export async function getPlans() {
  const companyId = await getActiveCompanyId()
  if (!companyId) return []
  return prisma.subscriptionPlan.findMany({
    where: { companyId },
    include: { subscriptions: { select: { status: true } } },
    orderBy: [{ active: "desc" }, { name: "asc" }],
  })
}

export async function getSubscriptions() {
  const companyId = await getActiveCompanyId()
  if (!companyId) return []
  await closeEndedSubscriptions(companyId)
  return prisma.subscription.findMany({
    where: { companyId },
    include: { customer: { select: { id: true, name: true } }, _count: { select: { invoices: true } } },
    orderBy: { createdAt: "desc" },
  })
}

export async function getSubscriptionById(id: string) {
  const companyId = await getActiveCompanyId()
  if (!companyId) return null
  await closeEndedSubscriptions(companyId)
  return prisma.subscription.findFirst({
    where: { id, companyId },
    include: {
      customer: true,
      plan: true,
      invoices: { orderBy: [{ periodStart: "desc" }, { createdAt: "desc" }] },
    },
  })
}

export async function getBillingCustomers() {
  const companyId = await getActiveCompanyId()
  if (!companyId) return []
  await closeEndedSubscriptions(companyId)
  return prisma.customer.findMany({
    where: { companyId },
    include: {
      subscriptions: { where: { status: "ACTIVE" }, select: { id: true } },
      invoices: { where: { status: { in: ["SENT", "PARTIALLY_PAID"] } }, select: { total: true, amountPaid: true } },
    },
    orderBy: { name: "asc" },
  })
}

// Paiements reçus (hors caisse), du plus récent au plus ancien, filtrés par l'entreprise de la facture
export async function getBillingPayments() {
  const companyId = await getActiveCompanyId()
  if (!companyId) return []
  return prisma.invoicePayment.findMany({
    where: { invoice: { companyId, source: { not: "POS" } } },
    include: {
      invoice: {
        select: {
          id: true, reference: true, status: true, currency: true, periodStart: true, periodEnd: true,
          customer: { select: { name: true, phone: true } },
          subscription: { select: { id: true, reference: true, planName: true } },
        },
      },
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take: 500,
  })
}

// Abonnements payés d'avance qu'on peut renouveler (formulaire « Enregistrer un réabonnement »)
export async function getRenewableSubscriptions() {
  const companyId = await getActiveCompanyId()
  if (!companyId) return []
  return prisma.subscription.findMany({
    where: { companyId, status: "ACTIVE", billingMode: "PREPAID", nextBillingDate: { not: null } },
    include: { customer: { select: { name: true } } },
    orderBy: [{ nextBillingDate: "asc" }],
  })
}

// ─── Clients ─────────────────────────────────────────────────────────────────

export async function createBillingCustomer(formData: FormData): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const name = text(formData.get("name"))
  if (!name) return { ok: false, error: "Le nom du client est obligatoire" }
  const customer = await prisma.customer.create({
    data: {
      name,
      email: text(formData.get("email")) || null,
      phone: text(formData.get("phone")) || null,
      companyId,
    },
  })
  revalidateBilling()
  revalidatePath("/crm/customers")
  return { ok: true, id: customer.id }
}

// ─── Formules ────────────────────────────────────────────────────────────────

export async function createPlan(formData: FormData): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }

  const parsed = readPlanForm(formData)
  if ("error" in parsed) return { ok: false, error: parsed.error }
  const data = parsed.data

  // Chaque formule est facturée comme un service (compte 706)
  const plan = await prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: { name: `Abonnement ${data.name}`, type: "SERVICE", price: data.price, companyId },
    })
    return tx.subscriptionPlan.create({ data: { ...data, productId: product.id, companyId } })
  })
  revalidateBilling()
  return { ok: true, id: plan.id }
}

export async function setPlanActive(id: string, active: boolean): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const res = await prisma.subscriptionPlan.updateMany({ where: { id, companyId }, data: { active } })
  if (res.count === 0) return { ok: false, error: "Formule introuvable" }
  revalidateBilling()
  return { ok: true }
}

// Champs communs à la création et à la modification d'une formule
function readPlanForm(formData: FormData): { error: string } | { data: { name: string; description: string | null; price: number; taxRate: number; interval: string } } {
  const name = text(formData.get("name"))
  const description = text(formData.get("description")) || null
  const price = num(formData.get("price"))
  const taxRate = num(formData.get("taxRate"))
  const interval = text(formData.get("interval"))
  if (!name) return { error: "Le nom de la formule est obligatoire" }
  if (!Number.isFinite(price) || price < 0) return { error: "Prix invalide" }
  if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) return { error: "Taux de TVA invalide" }
  if (!BILLING_INTERVALS[interval]) return { error: "Périodicité invalide" }
  return { data: { name, description, price: round2(price), taxRate: round2(taxRate), interval } }
}

/**
 * Modifie une formule. Chaque abonnement garde son prix, sa TVA et sa périodicité :
 * seuls les nouveaux abonnements prennent les nouvelles valeurs, sauf si
 * « applyToSubscriptions » est coché (prix et TVA reportés sur les abonnements en cours).
 * Le nouveau nom est repris sur tous les abonnements de la formule.
 */
export async function updatePlan(id: string, formData: FormData): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const parsed = readPlanForm(formData)
  if ("error" in parsed) return { ok: false, error: parsed.error }
  const data = parsed.data
  const applyToSubscriptions = formData.get("applyToSubscriptions") === "on"

  const plan = await prisma.subscriptionPlan.findFirst({ where: { id, companyId } })
  if (!plan) return { ok: false, error: "Formule introuvable" }
  const company = await prisma.company.findUnique({ where: { id: companyId }, select: { taxEnabled: true } })
  if (company?.taxEnabled === false) data.taxRate = 0

  const updated = await prisma.$transaction(async (tx) => {
    await tx.subscriptionPlan.update({ where: { id }, data })
    await tx.product.update({ where: { id: plan.productId }, data: { name: `Abonnement ${data.name}`, price: data.price } })
    await tx.subscription.updateMany({ where: { planId: id, companyId }, data: { planName: data.name } })
    if (!applyToSubscriptions) return 0
    const res = await tx.subscription.updateMany({
      where: { planId: id, companyId, status: { in: ["ACTIVE", "PAUSED"] } },
      data: { unitPrice: data.price, taxRate: data.taxRate },
    })
    return res.count
  })
  revalidateBilling()
  return { ok: true, message: updated > 0 ? `Formule modifiée, nouveau prix appliqué à ${updated} abonnement${updated > 1 ? "s" : ""}` : "Formule modifiée" }
}

/**
 * Supprime définitivement une formule. Ses abonnements restent : ils gardent leur nom de
 * formule, leur prix, leur TVA, leur périodicité et leur service, et continuent d'être facturés.
 */
export async function deletePlan(id: string): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const plan = await prisma.subscriptionPlan.findFirst({ where: { id, companyId } })
  if (!plan) return { ok: false, error: "Formule introuvable" }

  // Le service créé avec la formule part aussi s'il n'apparaît sur aucun document ni abonnement
  const product = await prisma.product.findUnique({
    where: { id: plan.productId },
    include: { _count: { select: { quoteLines: true, invoiceLines: true, purchaseOrderLines: true, inventoryTransactions: true, stocks: true, subscriptionPlans: true, subscriptions: true } } },
  })
  const planSubscriptions = await prisma.subscription.count({ where: { planId: id } })
  const productUnused = product && planSubscriptions === 0 && Object.entries(product._count).every(([key, n]) => (key === "subscriptionPlans" ? n <= 1 : n === 0))

  await prisma.$transaction(async (tx) => {
    // Filet de sécurité pour les abonnements créés avant que le service soit gardé sur l'abonnement
    await tx.subscription.updateMany({ where: { planId: id, productId: null }, data: { productId: plan.productId } })
    await tx.subscriptionPlan.delete({ where: { id } })
    if (productUnused) await tx.product.delete({ where: { id: plan.productId } })
  })
  revalidateBilling()
  return { ok: true }
}

// ─── Abonnements ─────────────────────────────────────────────────────────────

export async function createSubscription(formData: FormData): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }

  const customerId = text(formData.get("customerId"))
  const planId = text(formData.get("planId"))
  const quantity = parseInt(text(formData.get("quantity")) || "1", 10)
  const priceInput = text(formData.get("unitPrice"))
  const startDate = parseDay(formData.get("startDate")) || today()
  const endDate = text(formData.get("endDate")) ? parseDay(formData.get("endDate")) : null
  const paymentTermDays = parseInt(text(formData.get("paymentTermDays")) || "15", 10)
  const autoIssue = formData.get("autoIssue") === "on"
  const notes = text(formData.get("notes")) || null
  // Payé d'avance par défaut ; « facture d'abord » garde le comportement historique
  const billingMode = text(formData.get("billingMode")) || "PREPAID"
  if (!isBillingMode(billingMode)) return { ok: false, error: "Mode de facturation invalide" }
  const payNow = billingMode === "PREPAID" && formData.get("payNow") === "on"
  let renewInput: RenewInput | null = null
  if (payNow) {
    const parsed = readRenewInput({
      periods: text(formData.get("payPeriods")) || "1",
      method: text(formData.get("payMethod")),
      date: text(formData.get("payDate")),
      reference: text(formData.get("payReference")),
    })
    if ("error" in parsed) return { ok: false, error: parsed.error }
    renewInput = parsed.data
  }

  if (!customerId || !planId) return { ok: false, error: "Choisissez un client et une formule" }
  if (!Number.isInteger(quantity) || quantity <= 0) return { ok: false, error: "Quantité invalide" }
  if (!Number.isInteger(paymentTermDays) || paymentTermDays < 0 || paymentTermDays > 365) return { ok: false, error: "Délai de paiement invalide" }
  if (text(formData.get("endDate")) && !endDate) return { ok: false, error: "Date de fin invalide" }
  if (endDate && endDate <= startDate) return { ok: false, error: "La date de fin doit être après la date de début" }

  const [customer, plan] = await Promise.all([
    prisma.customer.findFirst({ where: { id: customerId, companyId }, select: { id: true } }),
    prisma.subscriptionPlan.findFirst({ where: { id: planId, companyId, active: true } }),
  ])
  if (!customer || !plan) return { ok: false, error: "Client ou formule introuvable" }

  const unitPrice = priceInput ? num(priceInput) : plan.price
  if (!Number.isFinite(unitPrice) || unitPrice < 0) return { ok: false, error: "Prix invalide" }

  let created: { sub: { id: string }; renewal: RenewResult | null }
  try {
    // Création et premier réabonnement payé dans la même transaction : rien n'est gardé si le paiement échoue
    created = await prisma.$transaction(async (tx) => {
      const reference = await nextSequenceNumber(tx, companyId, "ABO", new Date())
      const sub = await tx.subscription.create({
        data: {
          reference,
          customerId,
          planId,
          planName: plan.name,
          interval: plan.interval,
          productId: plan.productId,
          quantity,
          unitPrice: round2(unitPrice),
          taxRate: plan.taxRate,
          startDate,
          endDate,
          nextBillingDate: startDate,
          paymentTermDays,
          autoIssue,
          billingMode,
          notes,
          companyId,
        },
      })
      const renewal = renewInput ? await renewPrepaidTx(tx, companyId, sub.id, renewInput) : null
      return { sub, renewal }
    }, { timeout: 30_000 })
  } catch (e) {
    return actionError("createSubscription", e, "Erreur lors de la création de l'abonnement")
  }
  const { sub, renewal } = created

  // Facture d'abord : la première période est facturée tout de suite si elle a déjà commencé.
  // Payé d'avance : aucune facture sans paiement.
  if (billingMode === "POSTPAID" && startDate <= today()) await billDuePeriods(companyId, sub.id)

  revalidateBilling()
  if (renewal) return { ok: true, id: sub.id, message: `Abonnement créé. ${renewMessage(renewal)}` }
  return { ok: true, id: sub.id }
}

/**
 * Réabonnement d'un abonnement payé d'avance : le client a payé `periods` période(s).
 * Chaque période reçoit sa facture, validée et entièrement payée (justificatif), et la date
 * du prochain réabonnement avance d'autant. Tout ou rien (une seule transaction).
 */
export async function renewSubscription(id: string, input: { periods: number; method: string; date?: string; reference?: string; expectedCyclesDone?: number }): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  if (typeof id !== "string" || !id) return { ok: false, error: "Abonnement introuvable" }
  const parsed = readRenewInput(input ?? {})
  if ("error" in parsed) return { ok: false, error: parsed.error }
  try {
    const res = await renewPrepaid(companyId, id, parsed.data)
    revalidateBilling()
    for (const inv of res.invoices) revalidatePath(`/finance/invoices/${inv.invoiceId}`)
    return { ok: true, id: res.invoices[res.invoices.length - 1].invoiceId, message: renewMessage(res) }
  } catch (e) {
    // Course perdue sur la contrainte unique (subscriptionId, periodStart)
    if ((e as { code?: string }).code === "P2002") return { ok: false, error: "Cette période vient d'être réglée, réessayez" }
    return actionError("renewSubscription", e, "Erreur lors de l'enregistrement du réabonnement")
  }
}

// Même action depuis un formulaire (fenêtre « Enregistrer un réabonnement »)
export async function renewSubscriptionForm(formData: FormData): Promise<ActionResult> {
  const id = String(formData.get("subscriptionId") ?? "").trim()
  const periods = Number(String(formData.get("periods") ?? "1").trim())
  return renewSubscription(id, {
    periods,
    method: String(formData.get("method") ?? ""),
    date: String(formData.get("date") ?? "").trim() || undefined,
    reference: String(formData.get("reference") ?? "").trim() || undefined,
    expectedCyclesDone: formData.get("expectedCyclesDone") ? Number(formData.get("expectedCyclesDone")) : undefined,
  })
}

// Change le mode de facturation d'un abonnement en cours (actif ou suspendu).
// Facture d'abord -> payé d'avance : plus de facture automatique. Payé d'avance -> facture d'abord :
// les périodes non payées seront facturées par la facturation automatique.
export async function setSubscriptionBillingMode(id: string, mode: "PREPAID" | "POSTPAID"): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  if (!isBillingMode(mode)) return { ok: false, error: "Mode de facturation invalide" }
  if (typeof id !== "string" || !id) return { ok: false, error: "Abonnement introuvable" }
  const sub = await prisma.subscription.findFirst({
    where: { id, companyId, status: { in: ["ACTIVE", "PAUSED"] } },
    select: { startDate: true, interval: true, cyclesDone: true, nextBillingDate: true, billingMode: true },
  })
  if (!sub) return { ok: false, error: "Le mode ne peut être changé que sur un abonnement actif ou suspendu" }
  // Payé d'avance -> facture d'abord : les périodes entièrement passées sans paiement ne sont pas
  // facturées d'un coup (comme une reprise après suspension) ; la facturation repart de la période en cours
  let skip: { cyclesDone: number; nextBillingDate: Date } | null = null
  if (mode === "POSTPAID" && sub.billingMode === "PREPAID" && sub.nextBillingDate) {
    const now = today()
    let cycle = sub.cyclesDone
    while (cycle - sub.cyclesDone < 1200 && billingPeriod(sub.startDate, sub.interval, cycle).end < now) cycle++
    if (cycle !== sub.cyclesDone) skip = { cyclesDone: cycle, nextBillingDate: billingPeriod(sub.startDate, sub.interval, cycle).start }
  }
  const res = await prisma.subscription.updateMany({
    where: { id, companyId, status: { in: ["ACTIVE", "PAUSED"] }, cyclesDone: sub.cyclesDone },
    data: { billingMode: mode, ...(skip ?? {}) },
  })
  if (res.count === 0) return { ok: false, error: "L'abonnement a été modifié entre-temps, réessayez" }
  revalidateBilling()
  return { ok: true, message: mode === "PREPAID" ? "Abonnement passé en payé d'avance" : "Abonnement passé en facture d'abord" }
}

// Facture la prochaine période tout de suite (facturation d'avance)
export async function billSubscriptionNow(id: string): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const sub = await prisma.subscription.findFirst({ where: { id, companyId }, select: { billingMode: true } })
  if (!sub) return { ok: false, error: "Abonnement introuvable" }
  if (sub.billingMode === "PREPAID") return { ok: false, error: "Abonnement payé d'avance : enregistrez un réabonnement" }
  try {
    // billNextPeriod ne facture que les abonnements « facture d'abord » (changement de mode concurrent compris)
    const res = await billNextPeriod(companyId, id)
    if (!res) return { ok: false, error: "Aucune période à facturer pour cet abonnement" }
    revalidateBilling()
    return { ok: true, id: res.invoiceId, message: res.reference ? `Facture ${res.reference} émise` : "Brouillon de facture créé" }
  } catch (e) {
    return { ok: false, error: (e as Error).message || "Erreur lors de la facturation" }
  }
}

// Refacture la période d'une facture d'abonnement annulée (condition côté interface : canRebill de @/lib/billing).
// La facture annulée est cherchée dans l'entreprise active uniquement.
export async function rebillCancelledInvoice(invoiceId: string): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  if (typeof invoiceId !== "string" || !invoiceId) return { ok: false, error: "Facture introuvable" }
  try {
    const res = await rebillPeriod(companyId, invoiceId)
    revalidateBilling()
    revalidatePath(`/finance/invoices/${invoiceId}`)
    return { ok: true, id: res.invoiceId, message: res.reference ? `Facture ${res.reference} émise` : "Brouillon de facture créé" }
  } catch (e) {
    // Course perdue sur la contrainte unique (subscriptionId, periodStart)
    if ((e as { code?: string }).code === "P2002") return { ok: false, error: "Cette période a déjà été refacturée" }
    // Erreurs de base de données : message générique, détail dans les journaux du serveur
    if ((e as Error).name?.startsWith("PrismaClient")) {
      console.error("rebillCancelledInvoice", e)
      return { ok: false, error: "Erreur lors de la refacturation" }
    }
    return { ok: false, error: (e as Error).message || "Erreur lors de la refacturation" }
  }
}

// Facture toutes les échéances arrivées à terme de l'entreprise
export async function runBillingNow(): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const { created, errors } = await runDueBilling(companyId)
  revalidateBilling()
  if (errors.length > 0) return { ok: false, error: `${created} facture(s) créée(s), ${errors.length} erreur(s) : ${errors[0]}` }
  return { ok: true, message: created === 0 ? "Aucune échéance à facturer" : `${created} facture(s) générée(s)` }
}

export async function pauseSubscription(id: string): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const res = await prisma.subscription.updateMany({ where: { id, companyId, status: "ACTIVE" }, data: { status: "PAUSED" } })
  if (res.count === 0) return { ok: false, error: "Seul un abonnement actif peut être suspendu" }
  revalidateBilling()
  return { ok: true }
}

// Reprise : les périodes entièrement passées pendant la suspension ne sont pas facturées
export async function resumeSubscription(id: string): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const sub = await prisma.subscription.findFirst({ where: { id, companyId, status: "PAUSED" } })
  if (!sub) return { ok: false, error: "Seul un abonnement suspendu peut être repris" }

  const now = today()
  let cycle = sub.cyclesDone
  while (billingPeriod(sub.startDate, sub.interval, cycle).end < now) cycle++
  const next = billingPeriod(sub.startDate, sub.interval, cycle).start
  const ended = Boolean(sub.endDate && next >= toDay(sub.endDate))

  const res = await prisma.subscription.updateMany({
    where: { id, companyId, status: "PAUSED", cyclesDone: sub.cyclesDone },
    // Plus de période à facturer : actif jusqu'à la date de fin, terminé si elle est passée
    data: { status: ended && sub.endDate! <= now ? "ENDED" : "ACTIVE", cyclesDone: cycle, nextBillingDate: ended ? null : next },
  })
  if (res.count === 0) return { ok: false, error: "L'abonnement a été modifié entre-temps, réessayez" }
  // Payé d'avance : rien n'est facturé à la reprise, la date du prochain réabonnement est à jour
  if (!ended && sub.billingMode === "POSTPAID") await billDuePeriods(companyId, id)
  revalidateBilling()
  return { ok: true, message: ended ? "Engagement terminé : l'abonnement est clos" : "Abonnement repris" }
}

/**
 * Supprime définitivement un abonnement, quel que soit son statut : il n'est plus facturé.
 * Ses factures restent (le lien vers l'abonnement est vidé, la référence reste dans leurs notes).
 */
export async function deleteSubscription(id: string): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const res = await prisma.subscription.deleteMany({ where: { id, companyId } })
  if (res.count === 0) return { ok: false, error: "Abonnement introuvable" }
  revalidateBilling()
  return { ok: true }
}

export async function cancelSubscription(id: string): Promise<ActionResult> {
  const companyId = await getActiveCompanyId()
  if (!companyId) return { ok: false, error: "Non autorisé" }
  const res = await prisma.subscription.updateMany({
    where: { id, companyId, status: { in: ["ACTIVE", "PAUSED"] } },
    data: { status: "CANCELLED", nextBillingDate: null, cancelledAt: new Date() },
  })
  if (res.count === 0) return { ok: false, error: "Cet abonnement ne peut plus être résilié" }
  revalidateBilling()
  return { ok: true }
}
