import { prisma } from "@/lib/db"
import { redirect } from "next/navigation"
import Link from "next/link"
import { getActiveCompanyId } from "@/lib/session"
import { StatCard, DashboardHeader, ListCard, ListRow } from "@/components/dashboard/StatCard"
import ActionButton from "@/components/billing/ActionButton"
import { runBillingNow } from "@/app/billing-actions"
import { formatMoney, isOverdue, round2 } from "@/lib/invoicing"
import { addDays, formatDay, monthlyValue, today } from "@/lib/billing"

export const dynamic = "force-dynamic"

export default async function BillingDashboard() {
  const companyId = await getActiveCompanyId()
  if (!companyId) redirect("/")

  const now = today()
  const in30 = addDays(now, 30)
  const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))

  const [company, active, dueCount, upcoming, openInvoices, paidMonth, pausedCount] = await Promise.all([
    prisma.company.findUnique({ where: { id: companyId }, select: { currency: true } }),
    prisma.subscription.findMany({ where: { companyId, status: "ACTIVE" }, select: { quantity: true, unitPrice: true, plan: { select: { interval: true } } } }),
    prisma.subscription.count({ where: { companyId, status: "ACTIVE", nextBillingDate: { lte: now } } }),
    prisma.subscription.findMany({
      where: { companyId, status: "ACTIVE", nextBillingDate: { gt: now, lte: in30 } },
      include: { customer: { select: { name: true } }, plan: { select: { name: true } } },
      orderBy: { nextBillingDate: "asc" },
      take: 8,
    }),
    prisma.invoice.findMany({
      where: { companyId, status: { in: ["SENT", "PARTIALLY_PAID"] } },
      include: { customer: { select: { name: true } } },
      orderBy: [{ dueDate: { sort: "asc", nulls: "last" } }],
    }),
    prisma.invoicePayment.aggregate({ where: { companyId, date: { gte: startOfMonth } }, _sum: { amount: true } }),
    prisma.subscription.count({ where: { companyId, status: "PAUSED" } }),
  ])

  const currency = company?.currency || "CDF"
  const money = (n: number) => formatMoney(n, currency)
  const mrr = round2(active.reduce((sum, s) => sum + monthlyValue({ ...s, interval: s.plan.interval }), 0))
  const toCollect = round2(openInvoices.reduce((sum, i) => sum + i.total - i.amountPaid, 0))
  const overdue = openInvoices.filter(isOverdue)
  const overdueAmount = round2(overdue.reduce((sum, i) => sum + i.total - i.amountPaid, 0))

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
        <DashboardHeader title="Tableau de bord Facturation" subtitle="Abonnements clients, factures récurrentes et encaissements" />
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <ActionButton action={runBillingNow} success="Facturation effectuée" className="btn btn-primary"
            confirmText={dueCount > 0 ? `Générer les factures des ${dueCount} abonnement(s) arrivé(s) à échéance ?` : undefined}>
            Facturer les échéances{dueCount > 0 ? ` (${dueCount})` : ""}
          </ActionButton>
          <Link href="/billing/subscriptions/new" className="btn">+ Nouvel abonnement</Link>
        </div>
      </div>

      <div className="dashboard-grid">
        <StatCard title="Revenu mensuel récurrent (HT)" value={money(mrr)} color="#0d9488" />
        <StatCard title={pausedCount > 0 ? `Abonnements actifs (${pausedCount} suspendu${pausedCount > 1 ? "s" : ""})` : "Abonnements actifs"} value={active.length} color="#3b82f6" />
        <StatCard title={`Reste à encaisser (${openInvoices.length} facture${openInvoices.length > 1 ? "s" : ""})`} value={money(toCollect)} color="#f59e0b" />
        <StatCard title="Encaissé ce mois" value={money(paidMonth._sum.amount || 0)} color="#10b981" />
      </div>

      <div className="data-grid" style={{ marginTop: "2rem" }}>
        <ListCard title={`Factures en retard (${money(overdueAmount)})`} empty="Aucune facture en retard." isEmpty={overdue.length === 0}>
          {overdue.slice(0, 8).map(inv => (
            <ListRow
              key={inv.id}
              primary={<Link href={`/billing/invoices/${inv.id}`}>{inv.reference}</Link>}
              secondary={`${inv.customer?.name || "Client inconnu"} — échéance le ${inv.dueDate?.toLocaleDateString("fr-FR")}`}
              right={<span style={{ fontWeight: 700, color: "#b91c1c" }}>{formatMoney(inv.total - inv.amountPaid, inv.currency)}</span>}
            />
          ))}
        </ListCard>

        <ListCard title="Prochains renouvellements (30 jours)" empty="Aucun renouvellement prévu dans les 30 prochains jours." isEmpty={upcoming.length === 0}>
          {upcoming.map(sub => (
            <ListRow
              key={sub.id}
              primary={<Link href={`/billing/subscriptions/${sub.id}`}>{sub.customer.name}</Link>}
              secondary={`${sub.plan.name} — le ${formatDay(sub.nextBillingDate)}`}
              right={<span style={{ fontWeight: 700 }}>{money(round2(sub.quantity * sub.unitPrice))} HT</span>}
            />
          ))}
        </ListCard>
      </div>
    </div>
  )
}
