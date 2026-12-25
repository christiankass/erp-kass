import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { StatCard, StatGrid, PanelGrid, DashboardHeader, ListCard, ListRow } from "@/components/dashboard/StatCard"
import { formatMoney, isOverdue } from "@/lib/invoicing"

export const dynamic = "force-dynamic"

export default async function FinanceDashboard() {
  const session = await getServerSession(authOptions)
  const companyId = session?.user?.companyId
  if (!companyId) redirect("/login")

  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const company = await prisma.company.findUnique({ where: { id: companyId }, select: { currency: true } })
  const money = (n: number) => formatMoney(n, company?.currency || 'CDF')

  // Encaissements = paiements reçus sur factures + ventes comptoir (POS)
  const [paymentsMonth, paymentsTotal, posMonth, posTotal, pending, journalCount, unpaidInvoices] = await Promise.all([
    prisma.invoicePayment.aggregate({ where: { companyId, cancelledAt: null, date: { gte: startOfMonth } }, _sum: { amount: true } }),
    prisma.invoicePayment.aggregate({ where: { companyId, cancelledAt: null }, _sum: { amount: true } }),
    prisma.invoice.aggregate({ where: { companyId, source: "POS", status: "PAID", createdAt: { gte: startOfMonth } }, _sum: { total: true } }),
    prisma.invoice.aggregate({ where: { companyId, source: "POS", status: "PAID" }, _sum: { total: true } }),
    prisma.invoice.aggregate({ where: { companyId, status: { in: ["SENT", "PARTIALLY_PAID"] } }, _count: true, _sum: { total: true, amountPaid: true } }),
    prisma.journalEntry.count({ where: { companyId, date: { gte: startOfMonth } } }),
    prisma.invoice.findMany({
      where: { companyId, status: { in: ["SENT", "PARTIALLY_PAID"] } },
      include: { customer: true },
      orderBy: [{ dueDate: { sort: "asc", nulls: "last" } }, { issuedAt: "asc" }],
      take: 5,
    }),
  ])
  const paidMonth = (paymentsMonth._sum.amount || 0) + (posMonth._sum.total || 0)
  const paidTotal = (paymentsTotal._sum.amount || 0) + (posTotal._sum.total || 0)
  const pendingAmount = (pending._sum.total || 0) - (pending._sum.amountPaid || 0)

  return (
    <div>
      <DashboardHeader title="Tableau de bord Finance" subtitle="Encaissements, factures impayées et écritures du mois" />

      <StatGrid>
        <StatCard title="Encaissé ce mois" value={money(paidMonth)} color="#10b981" />
        <StatCard title="Encaissé (total)" value={money(paidTotal)} color="#3b82f6" />
        <StatCard title="Factures à encaisser" value={pending._count} sub={`(${money(pendingAmount)})`} color="#f59e0b" />
        <StatCard title="Écritures ce mois" value={journalCount} color="#8b5cf6" />
      </StatGrid>

      <PanelGrid>
        <ListCard title="Factures impayées (échéance la plus proche)" empty="Aucune facture impayée." isEmpty={unpaidInvoices.length === 0}>
          {unpaidInvoices.map(inv => (
            <ListRow
              key={inv.id}
              primary={<Link href={`/finance/invoices/${inv.id}`}>{inv.reference}</Link>}
              secondary={`${inv.customer?.name || "Client inconnu"} — ${inv.dueDate ? `échéance le ${inv.dueDate.toLocaleDateString('fr-FR')}${isOverdue(inv) ? ' (en retard)' : ''}` : `émise le ${(inv.issuedAt || inv.createdAt).toLocaleDateString('fr-FR')}`}`}
              right={<span className="font-bold whitespace-nowrap">{formatMoney(inv.total - inv.amountPaid, inv.currency)}</span>}
            />
          ))}
        </ListCard>
      </PanelGrid>
    </div>
  )
}
