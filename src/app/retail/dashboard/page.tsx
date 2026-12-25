import { getRetailDashboardMetrics } from "@/app/retail-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"
import { StatCard, StatGrid, DashboardHeader } from "@/components/dashboard/StatCard"
import { formatMoney } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"

export const dynamic = "force-dynamic"

export default async function RetailDashboard() {
  const currency = await getCompanyCurrency()
  const metrics = await getRetailDashboardMetrics()
  const { dict } = await getDictionary()

  if (!metrics) return <div>{dict.retail.pleaseReconnect}</div>

  return (
    <div>
      <DashboardHeader title={dict.retail.dashboardTitle} subtitle={dict.retail.dashboardSubtitle} />

      <StatGrid>
        <StatCard title={dict.retail.todaySales} value={`${metrics.invoiceCount} ${dict.retail.salesCount.trim()}`} color="#10b981" />
        <StatCard title={dict.retail.revenueDay} value={formatMoney(metrics.dailyRevenue || 0, currency)} color="#3b82f6" />
        <StatCard title={dict.retail.outOfStock} value={metrics.lowStockProducts} color="#f59e0b" valueClassName={metrics.lowStockProducts > 0 ? "text-orange-600" : undefined} />
        <StatCard title={dict.retail.totalItems} value={metrics.totalProducts} color="#8b5cf6" />
      </StatGrid>
    </div>
  )
}
