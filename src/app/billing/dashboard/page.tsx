import { prisma } from "@/lib/db"
import { redirect } from "next/navigation"
import Link from "next/link"
import { getActiveCompanyId } from "@/lib/session"
import { StatCard, StatGrid, PanelGrid, DashboardHeader, ListCard, ListRow } from "@/components/dashboard/StatCard"
import { Alert, ButtonLink } from "@/components/ui"
import ActionButton from "@/components/billing/ActionButton"
import { runBillingNow } from "@/app/billing-actions"
import { closeEndedSubscriptions } from "@/lib/billing-run"
import { formatMoney, invoiceTotals, isOverdue, round2 } from "@/lib/invoicing"
import { addDays, formatDay, monthlyValue, today } from "@/lib/billing"

export const dynamic = "force-dynamic"

export default async function BillingDashboard() {
  const companyId = await getActiveCompanyId()
  if (!companyId) redirect("/")

  const now = today()
  const in30 = addDays(now, 30)
  await closeEndedSubscriptions(companyId)
  const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))

  const [company, active, dueAll, upcoming, openInvoices, paidMonth, pausedCount] = await Promise.all([
    prisma.company.findUnique({ where: { id: companyId }, select: { currency: true, taxEnabled: true } }),
    prisma.subscription.findMany({ where: { companyId, status: "ACTIVE" }, select: { quantity: true, unitPrice: true, interval: true } }),
    prisma.subscription.findMany({
      where: { companyId, status: "ACTIVE", nextBillingDate: { lte: now } },
      include: { customer: { select: { name: true } } },
      orderBy: { nextBillingDate: "asc" },
    }),
    prisma.subscription.findMany({
      where: { companyId, status: "ACTIVE", nextBillingDate: { gt: now, lte: in30 } },
      include: { customer: { select: { name: true } } },
      orderBy: { nextBillingDate: "asc" },
      take: 8,
    }),
    prisma.invoice.findMany({
      where: { companyId, status: { in: ["SENT", "PARTIALLY_PAID"] } },
      include: { customer: { select: { name: true } } },
      orderBy: [{ dueDate: { sort: "asc", nulls: "last" } }],
    }),
    prisma.invoicePayment.aggregate({ where: { companyId, cancelledAt: null, date: { gte: startOfMonth } }, _sum: { amount: true } }),
    prisma.subscription.count({ where: { companyId, status: "PAUSED" } }),
  ])

  const currency = company?.currency || "CDF"
  // Échus : à facturer (facture d'abord) ou réabonnement attendu (payé d'avance)
  const dueSubs = dueAll.filter(s => s.billingMode !== "PREPAID")
  const expiredSubs = dueAll.filter(s => s.billingMode === "PREPAID")
  const dueCount = dueSubs.length
  // Montant que le client verra sur sa facture (TVA comprise si elle est activée)
  const periodTotal = (sub: { quantity: number; unitPrice: number; taxRate: number }) =>
    invoiceTotals([{ quantity: sub.quantity, unitPrice: sub.unitPrice, taxRate: company?.taxEnabled === false ? 0 : sub.taxRate }]).total
  const ttc = company?.taxEnabled === false ? "" : " TTC"
  const money = (n: number) => formatMoney(n, currency)
  const mrr = round2(active.reduce((sum, s) => sum + monthlyValue(s), 0))
  const toCollect = round2(openInvoices.reduce((sum, i) => sum + i.total - i.amountPaid, 0))
  const overdue = openInvoices.filter(isOverdue)
  const overdueAmount = round2(overdue.reduce((sum, i) => sum + i.total - i.amountPaid, 0))

  return (
    <div>
      <DashboardHeader
        title="Tableau de bord Facturation"
        subtitle="Abonnements clients, factures récurrentes et encaissements"
        actions={<>
          <ActionButton action={runBillingNow} success="Facturation effectuée" variant={dueCount > 0 ? "primary" : "outline"}
            confirmTitle="Facturer les échéances" confirmLabel="Générer les factures"
            confirmText={dueCount > 0 ? `Les factures des ${dueCount} abonnement(s) arrivé(s) à échéance vont être générées.` : undefined}>
            Facturer les échéances{dueCount > 0 ? ` (${dueCount})` : ""}
          </ActionButton>
          <ButtonLink href="/billing/payments" variant="outline">Paiements</ButtonLink>
          <ButtonLink href="/billing/subscriptions/new" variant="outline">+ Nouvel abonnement</ButtonLink>
        </>}
      />

      <StatGrid>
        <StatCard title="Revenu mensuel récurrent (HT)" value={money(mrr)} color="#0d9488" />
        <StatCard title={pausedCount > 0 ? `Abonnements actifs (${pausedCount} suspendu${pausedCount > 1 ? "s" : ""})` : "Abonnements actifs"} value={active.length} color="#3b82f6" />
        <StatCard title={`Reste à encaisser (${openInvoices.length} facture${openInvoices.length > 1 ? "s" : ""})`} value={money(toCollect)} color="#f59e0b" />
        <StatCard title="Encaissé ce mois" value={money(paidMonth._sum.amount || 0)} color="#10b981" />
      </StatGrid>

      {dueCount > 0 && (
        <Alert tone="warning" className="mb-5 md:mb-6">
          <strong>{dueCount} abonnement{dueCount > 1 ? "s" : ""} à facturer.</strong>{" "}
          Leur période a commencé mais la facture n&apos;est pas encore créée : cliquez sur « Facturer les échéances ».
          Pour que cela se fasse tout seul chaque jour, le serveur doit lancer la facturation automatique (tâche planifiée).
        </Alert>
      )}

      {expiredSubs.length > 0 && (
        <Alert tone="danger" className="mb-5 md:mb-6">
          <strong>{expiredSubs.length} réabonnement{expiredSubs.length > 1 ? "s" : ""} en retard.</strong>{" "}
          Ces clients payés d&apos;avance n&apos;ont pas encore renouvelé : relancez-les, puis enregistrez leur paiement.
        </Alert>
      )}

      <PanelGrid>
        {expiredSubs.length > 0 && (
          <ListCard title={`Réabonnements en retard (${expiredSubs.length})`} empty="" isEmpty={false}
            action={<ButtonLink href="/billing/payments" size="sm" variant="primary-soft">Enregistrer un paiement</ButtonLink>}>
            {expiredSubs.slice(0, 8).map(sub => (
              <ListRow
                key={sub.id}
                primary={<Link href={`/billing/subscriptions/${sub.id}`}>{sub.customer.name}</Link>}
                secondary={`${sub.planName} — attendu depuis le ${formatDay(sub.nextBillingDate)}`}
                right={<span className="font-bold whitespace-nowrap text-red-700">{money(periodTotal(sub))}{ttc}</span>}
              />
            ))}
          </ListCard>
        )}
        {dueCount > 0 && (
          <ListCard title={`À facturer maintenant (${dueCount})`} empty="" isEmpty={false}>
            {dueSubs.slice(0, 8).map(sub => (
              <ListRow
                key={sub.id}
                primary={<Link href={`/billing/subscriptions/${sub.id}`}>{sub.customer.name}</Link>}
                secondary={`${sub.planName} — période du ${formatDay(sub.nextBillingDate)}`}
                right={<span className="font-bold whitespace-nowrap">{money(periodTotal(sub))}{ttc}</span>}
              />
            ))}
          </ListCard>
        )}
        <ListCard title={`Factures en retard (${money(overdueAmount)})`} empty="Aucune facture en retard." isEmpty={overdue.length === 0}>
          {overdue.slice(0, 8).map(inv => (
            <ListRow
              key={inv.id}
              primary={<Link href={`/billing/invoices/${inv.id}`}>{inv.reference}</Link>}
              secondary={`${inv.customer?.name || "Client inconnu"} — échéance le ${inv.dueDate?.toLocaleDateString("fr-FR")}`}
              right={<span className="font-bold whitespace-nowrap text-red-700">{formatMoney(inv.total - inv.amountPaid, inv.currency)}</span>}
            />
          ))}
        </ListCard>

        <ListCard title="Prochains réabonnements et factures (30 jours)" empty="Rien de prévu dans les 30 prochains jours." isEmpty={upcoming.length === 0}>
          {upcoming.map(sub => (
            <ListRow
              key={sub.id}
              primary={<Link href={`/billing/subscriptions/${sub.id}`}>{sub.customer.name}</Link>}
              secondary={`${sub.planName} — ${sub.billingMode === "PREPAID" ? "réabonnement" : "facture"} le ${formatDay(sub.nextBillingDate)}`}
              right={<span className="font-bold whitespace-nowrap">{money(periodTotal(sub))}{ttc}</span>}
            />
          ))}
        </ListCard>
      </PanelGrid>
    </div>
  )
}
