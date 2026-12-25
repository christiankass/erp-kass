import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Badge } from "@/components/ui"
import { StatCard, StatGrid, PanelGrid, DashboardHeader, ListCard, ListRow, formatCurrency } from "@/components/dashboard/StatCard"
import { getCompanyCurrency } from "@/lib/company-currency"

export const dynamic = "force-dynamic"

export default async function HrDashboard() {
  const session = await getServerSession(authOptions)
  const companyId = session?.user?.companyId
  if (!companyId) redirect("/login")
  const currency = await getCompanyCurrency()

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const [employeesCount, presentToday, absentToday, pendingLeaves, onLeaveToday, pendingAdvances, payroll] = await Promise.all([
    prisma.employee.count({ where: { companyId } }),
    prisma.attendance.count({ where: { companyId, date: { gte: today, lt: tomorrow }, status: { in: ["PRESENT", "LATE", "HALF_DAY"] } } }),
    prisma.attendance.count({ where: { companyId, date: { gte: today, lt: tomorrow }, status: "ABSENT" } }),
    prisma.leaveRequest.findMany({
      where: { status: "PENDING", employee: { companyId } },
      include: { employee: true },
      orderBy: { startDate: "asc" },
      take: 5,
    }),
    prisma.leaveRequest.count({ where: { status: "APPROVED", startDate: { lte: tomorrow }, endDate: { gte: today }, employee: { companyId } } }),
    prisma.salaryAdvance.aggregate({ where: { companyId, status: "PENDING" }, _count: true, _sum: { amount: true } }),
    prisma.employee.aggregate({ where: { companyId }, _sum: { baseSalary: true } }),
  ])

  return (
    <div>
      <DashboardHeader title="Tableau de bord RH" subtitle="Effectifs, présences et demandes en attente" />

      <StatGrid>
        <StatCard title="Employés" value={employeesCount} color="#06b6d4" />
        <StatCard title="Présents aujourd'hui" value={presentToday} sub={absentToday > 0 ? `(${absentToday} absent${absentToday > 1 ? "s" : ""})` : undefined} color="#10b981" />
        <StatCard title="En congé aujourd'hui" value={onLeaveToday} color="#f59e0b" />
        <StatCard title="Masse salariale (base)" value={formatCurrency(payroll._sum.baseSalary || 0, currency)} color="#8b5cf6" />
      </StatGrid>

      <PanelGrid>
        <ListCard title="Demandes de congé en attente" empty="Aucune demande en attente." isEmpty={pendingLeaves.length === 0}>
          {pendingLeaves.map(l => (
            <ListRow
              key={l.id}
              primary={`${l.employee.firstName} ${l.employee.lastName}`}
              secondary={`Du ${l.startDate.toLocaleDateString('fr-FR')} au ${l.endDate.toLocaleDateString('fr-FR')}`}
              right={<Badge tone="warning">{l.type}</Badge>}
            />
          ))}
        </ListCard>

        <ListCard title="Avances sur salaire" empty="Aucune avance en attente de validation." isEmpty={pendingAdvances._count === 0}>
          <ListRow
            primary={`${pendingAdvances._count} demande${pendingAdvances._count > 1 ? "s" : ""} en attente`}
            secondary="À valider dans « Avances Salaires »"
            right={<span className="font-bold whitespace-nowrap">{formatCurrency(pendingAdvances._sum.amount || 0, currency)}</span>}
          />
        </ListCard>
      </PanelGrid>
    </div>
  )
}
