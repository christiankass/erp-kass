import { getRetailDashboardMetrics } from "@/app/retail-actions"
import Link from "next/link"
import { getDictionary } from "@/lib/i18n/getDictionary"

export const dynamic = "force-dynamic"

export default async function RetailDashboard() {
  const metrics = await getRetailDashboardMetrics()
  const { dict } = await getDictionary()

  if (!metrics) return <div>{dict.retail.pleaseReconnect}</div>

  return (
    <div>
      <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {dict.retail.dashboardTitle}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{dict.retail.dashboardSubtitle}</p>
      </div>

      <div className="dashboard-grid">
        <div className="card stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">{dict.retail.todaySales}</span>
          </div>
          <div className="stat-value">{metrics.invoiceCount} {dict.retail.salesCount.trim()}</div>
          <div className="stat-card-bar" style={{ backgroundColor: '#10b981' }}></div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">{dict.retail.revenueDay}</span>
          </div>
          <div className="stat-value">{(metrics.dailyRevenue || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</div>
          <div className="stat-card-bar" style={{ backgroundColor: '#3b82f6' }}></div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">{dict.retail.outOfStock}</span>
          </div>
          <div className="stat-value" style={{ color: metrics.lowStockProducts > 0 ? '#ea580c' : 'inherit' }}>{metrics.lowStockProducts}</div>
          <div className="stat-card-bar" style={{ backgroundColor: '#f59e0b' }}></div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">{dict.retail.totalItems}</span>
          </div>
          <div className="stat-value">{metrics.totalProducts}</div>
          <div className="stat-card-bar" style={{ backgroundColor: '#8b5cf6' }}></div>
        </div>
      </div>
    </div>
  )
}
