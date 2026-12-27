import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getDictionary } from "@/lib/i18n/getDictionary"
import { StatCard, StatGrid, PanelGrid, DashboardHeader, ListCard, ListRow } from "@/components/dashboard/StatCard"
import { Badge, ButtonLink } from "@/components/ui"
import { cn } from "@/lib/cn"

export const dynamic = "force-dynamic"

export default async function PharmacyDashboard() {
  const session = await getServerSession(authOptions)
  const companyId = session?.user?.companyId
  const { dict } = await getDictionary()

  if (!companyId) return <div>{dict.pharmacy.pleaseReconnect}</div>

  const ninetyDaysFromNow = new Date()
  ninetyDaysFromNow.setDate(ninetyDaysFromNow.getDate() + 90)
  
  const expiringLots = await prisma.stock.findMany({
    where: {
      quantity: { gt: 0 },
      expirationDate: { lte: ninetyDaysFromNow, not: null },
      location: { companyId }
    },
    include: { product: true },
    orderBy: { expirationDate: 'asc' },
    take: 10
  })

  const lowStockProducts = await prisma.product.findMany({
    where: { companyId, stock: { lt: 10 } },
    take: 5,
    orderBy: { stock: 'asc' }
  })

  const recentPrescriptions = await prisma.prescription.findMany({
    where: { companyId },
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { customer: true }
  })

  return (
    <div>
      <DashboardHeader title={dict.pharmacy.dashboardTitle} subtitle={dict.pharmacy.dashboardSubtitle} />

      <StatGrid>
        <StatCard title={dict.pharmacy.expiringLots} value={expiringLots.length} color="#ef4444" valueClassName={expiringLots.length > 0 ? "text-red-600" : undefined} />
        <StatCard title={dict.pharmacy.outOfStock} value={lowStockProducts.length} color="#f59e0b" />
        <StatCard title={dict.pharmacy.recentPrescriptions} value={recentPrescriptions.length} color="#3b82f6" />
      </StatGrid>

      <PanelGrid>
        <ListCard title={dict.pharmacy.expiringLotsSection} titleClassName="text-primary-dark" empty={dict.pharmacy.noExpiringLots} isEmpty={expiringLots.length === 0}>
          {expiringLots.map(stock => {
            const isExpired = new Date(stock.expirationDate!) < new Date()
            return (
              <ListRow
                key={stock.id}
                primary={stock.product.name}
                secondary={`${dict.pharmacy.lot} ${stock.batchNumber}`}
                right={
                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 md:gap-4">
                    <span className={cn("text-[0.9rem] font-semibold", isExpired ? "text-red-600" : "text-orange-600")}>
                      {new Date(stock.expirationDate!).toLocaleDateString('fr-FR')}
                    </span>
                    <Badge tone={isExpired ? "danger" : "warning"}>
                      {isExpired ? dict.pharmacy.expired : dict.pharmacy.close}
                    </Badge>
                  </div>
                }
              />
            )
          })}
        </ListCard>

        <ListCard title={dict.pharmacy.recentPrescriptions} empty={dict.pharmacy.noRecentPrescriptions} isEmpty={recentPrescriptions.length === 0}>
          {recentPrescriptions.map(presc => (
            <ListRow
              key={presc.id}
              primary={presc.customer.name}
              secondary={`${dict.pharmacy.dr} ${presc.doctorName || dict.pharmacy.notSpecified}`}
              right={
                <ButtonLink href={`/pharmacy/patients/${presc.customerId}`} variant="outline" size="sm">
                  {dict.pharmacy.btnView}
                </ButtonLink>
              }
            />
          ))}
        </ListCard>
      </PanelGrid>
    </div>
  )
}
