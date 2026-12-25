import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { StatCard, StatGrid, PanelGrid, DashboardHeader, ListCard, ListRow, formatCurrency } from "@/components/dashboard/StatCard"
import { getCompanyCurrency } from "@/lib/company-currency"

export const dynamic = "force-dynamic"

const projectStatus: Record<string, { label: string; badge: string }> = {
  PLANNING: { label: "Planification", badge: "badge-warning" },
  ACTIVE: { label: "En cours", badge: "badge-success" },
  COMPLETED: { label: "Terminé", badge: "badge-neutral" },
}

export default async function OpsDashboard() {
  const session = await getServerSession(authOptions)
  const companyId = session?.user?.companyId
  if (!companyId) redirect("/login")
  const currency = await getCompanyCurrency()

  const [activeProjects, tasksTodo, tasksInProgress, tasksDone, assets, projects] = await Promise.all([
    prisma.project.count({ where: { companyId, status: "ACTIVE" } }),
    prisma.projectTask.count({ where: { status: "TODO", project: { companyId } } }),
    prisma.projectTask.count({ where: { status: "IN_PROGRESS", project: { companyId } } }),
    prisma.projectTask.count({ where: { status: "DONE", project: { companyId } } }),
    prisma.asset.aggregate({ where: { companyId }, _count: true, _sum: { value: true } }),
    prisma.project.findMany({
      where: { companyId, status: { not: "COMPLETED" } },
      include: { tasks: { select: { status: true } } },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
  ])

  return (
    <div>
      <DashboardHeader title="Tableau de bord Projets & Opérations" subtitle="Avancement des projets, tâches et équipements" />

      <StatGrid>
        <StatCard title="Projets actifs" value={activeProjects} color="#6366f1" />
        <StatCard title="Tâches à faire" value={tasksTodo} color="#f59e0b" />
        <StatCard title="Tâches en cours" value={tasksInProgress} sub={`(${tasksDone} terminées)`} color="#3b82f6" />
        <StatCard title="Matériel" value={assets._count} sub={`(${formatCurrency(assets._sum.value || 0, currency)})`} color="#10b981" />
      </StatGrid>

      <PanelGrid>
        <ListCard title="Projets en cours" empty="Aucun projet en cours." isEmpty={projects.length === 0}>
          {projects.map(p => {
            const done = p.tasks.filter(t => t.status === "DONE").length
            const pct = p.tasks.length ? Math.round((done / p.tasks.length) * 100) : 0
            const s = projectStatus[p.status] || { label: p.status, badge: "badge-neutral" }
            return (
              <ListRow
                key={p.id}
                primary={p.name}
                secondary={`${done}/${p.tasks.length} tâches terminées — ${pct}%`}
                right={<span className={`badge ${s.badge}`}>{s.label}</span>}
              />
            )
          })}
        </ListCard>
      </PanelGrid>
    </div>
  )
}
