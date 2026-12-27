// Génération des factures d'abonnement (serveur uniquement)
import { prisma } from "@/lib/db"
import { generateReference } from "@/lib/reference"
import { issueDraftInvoice } from "@/lib/accounting"
import { invoiceTotals } from "@/lib/invoicing"
import { addDays, billingPeriod, today } from "@/lib/billing"

// Nombre maximal de périodes rattrapées en un passage pour un même abonnement
const MAX_CATCH_UP = 24

type BillResult = { invoiceId: string; reference: string | null } | null

// Facture la prochaine période d'un abonnement actif, qu'elle soit échue ou non.
// Renvoie null s'il n'y a plus rien à facturer (abonnement terminé, résilié, ou déjà facturé ailleurs).
export async function billNextPeriod(companyId: string, subscriptionId: string): Promise<BillResult> {
  return prisma.$transaction(async (tx) => {
    const sub = await tx.subscription.findFirst({
      where: { id: subscriptionId, companyId, status: "ACTIVE" },
      include: { plan: { select: { productId: true } }, customer: { select: { id: true } } },
    })
    if (!sub || !sub.nextBillingDate) return null

    const period = billingPeriod(sub.startDate, sub.interval, sub.cyclesDone)
    if (sub.endDate && period.start >= sub.endDate) {
      // Plus rien à facturer ; l'abonnement reste actif jusqu'à sa date de fin
      await tx.subscription.updateMany({
        where: { id: sub.id, cyclesDone: sub.cyclesDone },
        data: { status: sub.endDate <= today() ? "ENDED" : "ACTIVE", nextBillingDate: null },
      })
      return null
    }
    const following = billingPeriod(sub.startDate, sub.interval, sub.cyclesDone + 1)
    const ends = Boolean(sub.endDate && following.start >= sub.endDate)

    // Verrou optimiste : un seul appel peut facturer cette période
    const claimed = await tx.subscription.updateMany({
      where: { id: sub.id, companyId, status: "ACTIVE", cyclesDone: sub.cyclesDone },
      data: {
        cyclesDone: sub.cyclesDone + 1,
        // Dernière période facturée : plus de prochaine facture, mais l'abonnement
        // reste actif jusqu'à sa date de fin (closeEndedSubscriptions le termine ce jour-là)
        nextBillingDate: ends ? null : following.start,
      },
    })
    if (claimed.count === 0) return null

    // Service gardé sur l'abonnement (la formule a pu être supprimée depuis)
    const productId = sub.productId ?? sub.plan?.productId
    if (!productId) throw new Error(`Abonnement ${sub.reference} : aucun service à facturer`)
    const company = await tx.company.findUnique({ where: { id: companyId }, select: { currency: true, taxEnabled: true } })
    // TVA désactivée dans les paramètres : les nouvelles factures d'abonnement sont émises sans TVA
    const taxRate = company?.taxEnabled === false ? 0 : sub.taxRate
    const line = { productId, quantity: sub.quantity, unitPrice: sub.unitPrice, taxRate }
    const issueDay = today() > period.start ? today() : period.start
    const fmt = (d: Date) => d.toLocaleDateString("fr-FR", { timeZone: "UTC" })

    const invoice = await tx.invoice.create({
      data: {
        reference: generateReference("BR"),
        customerId: sub.customerId,
        ...invoiceTotals([line]),
        currency: company?.currency || "CDF",
        status: "DRAFT",
        source: "SUBSCRIPTION",
        subscriptionId: sub.id,
        periodStart: period.start,
        periodEnd: period.end,
        dueDate: addDays(issueDay, sub.paymentTermDays),
        notes: `Abonnement ${sub.reference} — ${sub.planName}\nPériode du ${fmt(period.start)} au ${fmt(period.end)}`,
        companyId,
        lines: { create: [line] },
      },
    })

    const reference = sub.autoIssue ? await issueDraftInvoice(tx, companyId, invoice.id) : null
    return { invoiceId: invoice.id, reference }
  })
}

// Passe à « Terminé » les abonnements actifs dont la date de fin est arrivée.
// companyId absent : toutes les entreprises (tâche planifiée).
export async function closeEndedSubscriptions(companyId?: string) {
  const res = await prisma.subscription.updateMany({
    where: { status: "ACTIVE", endDate: { lte: today() }, ...(companyId ? { companyId } : {}) },
    data: { status: "ENDED", nextBillingDate: null },
  })
  return res.count
}

// Facture les périodes échues d'un abonnement (rattrapage borné). Renvoie le nombre de factures créées.
export async function billDuePeriods(companyId: string, subscriptionId: string) {
  const now = today()
  let created = 0
  for (let i = 0; i < MAX_CATCH_UP; i++) {
    const s = await prisma.subscription.findFirst({ where: { id: subscriptionId, companyId }, select: { status: true, nextBillingDate: true } })
    if (!s || s.status !== "ACTIVE" || !s.nextBillingDate || s.nextBillingDate > now) break
    if (!(await billNextPeriod(companyId, subscriptionId))) break
    created++
  }
  return created
}

// Facture toutes les périodes échues (début de période <= aujourd'hui) des abonnements actifs.
// companyId absent : toutes les entreprises dont la licence est valide (tâche planifiée).
export async function runDueBilling(companyId?: string) {
  const now = today()
  await closeEndedSubscriptions(companyId)
  let companyFilter: string[] | undefined
  if (!companyId) {
    const companies = await prisma.company.findMany({
      where: { OR: [{ isMainCompany: true }, { licenseValidUntil: { gte: new Date() } }] },
      select: { id: true, isMainCompany: true, activeModules: true },
    })
    companyFilter = companies.filter(c => c.isMainCompany || c.activeModules.includes("BILLING")).map(c => c.id)
  }

  const due = await prisma.subscription.findMany({
    where: {
      status: "ACTIVE",
      nextBillingDate: { lte: now },
      companyId: companyId ?? { in: companyFilter },
    },
    select: { id: true, companyId: true },
  })

  let created = 0
  const errors: string[] = []
  for (const sub of due) {
    try {
      created += await billDuePeriods(sub.companyId, sub.id)
    } catch (e) {
      errors.push(`${sub.id} : ${(e as Error).message}`)
    }
  }
  return { created, errors }
}
