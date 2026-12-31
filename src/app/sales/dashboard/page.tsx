import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { StatCard, StatGrid, PanelGrid, DashboardHeader, ListCard, ListRow, formatCurrency } from "@/components/dashboard/StatCard"
import { getCompanyCurrency } from "@/lib/company-currency"

export const dynamic = "force-dynamic"

const quoteStatus: Record<string, { label: string; badge: string }> = {
  DRAFT: { label: "Brouillon", badge: "badge-neutral" },
  SENT: { label: "Envoyé", badge: "badge-warning" },
  ACCEPTED: { label: "Accepté", badge: "badge-success" },
  REJECTED: { label: "Refusé", badge: "badge-danger" },
}

export default async function SalesDashboard() {
  const session = await getServerSession(authOptions)
  const companyId = session?.user?.companyId
  if (!companyId) redirect("/login")
  const currency = await getCompanyCurrency()

  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const [newLeads, customersCount, quotesMonth, acceptedMonth, decidedMonth, recentQuotes] = await Promise.all([
    prisma.lead.count({ where: { companyId, status: "NEW" } }),
    prisma.customer.count({ where: { companyId } }),
    prisma.quotation.aggregate({ where: { companyId, createdAt: { gte: startOfMonth } }, _count: true, _sum: { total: true } }),
    prisma.quotation.count({ where: { companyId, status: "ACCEPTED", createdAt: { gte: startOfMonth } } }),
    prisma.quotation.count({ where: { companyId, status: { in: ["ACCEPTED", "REJECTED"] }, createdAt: { gte: startOfMonth } } }),
    prisma.quotation.findMany({
      where: { companyId },
      include: { customer: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ])

  const conversion = decidedMonth ? Math.round((acceptedMonth / decidedMonth) * 100) : 0

  return (
    <div>
      <DashboardHeader title="Tableau de bord Ventes & CRM" subtitle="Prospects, devis et taux de transformation" />

      <StatGrid>
        <StatCard title="Nouveaux prospects" value={newLeads} color="#8b5cf6" />
        <StatCard title="Clients" value={customersCount} color="#3b82f6" />
        <StatCard title="Devis ce mois" value={quotesMonth._count} sub={`(${formatCurrency(quotesMonth._sum.total || 0, currency)} HT)`} color="#f59e0b" />
        <StatCard title="Taux d'acceptation (mois)" value={`${conversion} %`} color="#10b981" />
      </StatGrid>

      <PanelGrid>
        <ListCard title="Derniers devis" empty="Aucun devis pour le moment." isEmpty={recentQuotes.length === 0}>
          {recentQuotes.map(q => {
            const s = quoteStatus[q.status] || { label: q.status, badge: "badge-neutral" }
            return (
              <ListRow
                key={q.id}
                primary={<Link href={`/sales/quotes/${q.id}`}>{q.reference}</Link>}
                secondary={`${q.customer?.name || "Client inconnu"} — ${formatCurrency(q.total, currency)} HT`}
                right={<span className={`badge ${s.badge}`}>{s.label}</span>}
              />
            )
          })}
        </ListCard>
      </PanelGrid>
    </div>
  )
}
