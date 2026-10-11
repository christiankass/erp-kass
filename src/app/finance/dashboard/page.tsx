import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { StatCard, DashboardHeader, ListCard, ListRow, formatCurrency } from "@/components/dashboard/StatCard"

export const dynamic = "force-dynamic"

export default async function FinanceDashboard() {
  const session = await getServerSession(authOptions)
  const companyId = (session?.user as any)?.companyId
  if (!companyId) redirect("/login")

  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const [paidMonth, paidTotal, pending, journalCount, unpaidInvoices] = await Promise.all([
    prisma.invoice.aggregate({ where: { companyId, status: "PAID", createdAt: { gte: startOfMonth } }, _sum: { total: true } }),
    prisma.invoice.aggregate({ where: { companyId, status: "PAID" }, _sum: { total: true } }),
    prisma.invoice.aggregate({ where: { companyId, status: { in: ["DRAFT", "SENT"] } }, _count: true, _sum: { total: true } }),
    prisma.journalEntry.count({ where: { companyId, date: { gte: startOfMonth } } }),
    prisma.invoice.findMany({
      where: { companyId, status: "SENT" },
      include: { customer: true },
      orderBy: { createdAt: "asc" },
      take: 5,
    }),
  ])

  return (
    <div>
      <DashboardHeader title="Tableau de bord Finance" subtitle="Encaissements, factures impayées et écritures du mois" />

      <div className="dashboard-grid">
        <StatCard title="Encaissé ce mois" value={formatCurrency(paidMonth._sum.total || 0)} color="#10b981" />
        <StatCard title="Encaissé (total)" value={formatCurrency(paidTotal._sum.total || 0)} color="#3b82f6" />
        <StatCard title="Factures en attente" value={pending._count} sub={`(${formatCurrency(pending._sum.total || 0)})`} color="#f59e0b" />
        <StatCard title="Écritures ce mois" value={journalCount} color="#8b5cf6" />
      </div>

      <div className="data-grid" style={{ marginTop: '2rem' }}>
        <ListCard title="Factures envoyées non payées (les plus anciennes)" empty="Aucune facture impayée." isEmpty={unpaidInvoices.length === 0}>
          {unpaidInvoices.map(inv => (
            <ListRow
              key={inv.id}
              primary={<Link href={`/finance/invoices/${inv.id}`}>{inv.reference}</Link>}
              secondary={`${inv.customer?.name || "Client inconnu"} — émise le ${inv.createdAt.toLocaleDateString('fr-FR')}`}
              right={<span style={{ fontWeight: 700 }}>{formatCurrency(inv.total)}</span>}
            />
          ))}
        </ListCard>
      </div>
    </div>
  )
}
