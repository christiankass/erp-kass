import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import Link from "next/link"
import { getDictionary } from "@/lib/i18n/getDictionary"

export const dynamic = "force-dynamic"

export default async function WarehouseDashboard() {
  const session = await getServerSession(authOptions)
  const companyId = (session?.user as any)?.companyId
  const { dict } = await getDictionary()

  if (!companyId) return <div>{dict.warehouse.pleaseReconnect}</div>

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Mouvements du jour
  const todaysMovements = await prisma.inventoryTransaction.count({
    where: { product: { companyId }, createdAt: { gte: today } }
  })

  // Produits en rupture de stock globalement
  const lowStockProducts = await prisma.product.findMany({
    where: { companyId, stock: { lt: 10 }, type: 'GOODS' },
    take: 5,
    orderBy: { stock: 'asc' }
  })

  // Répartition par emplacements (simplifié)
  const locationsCount = await prisma.location.count({
    where: { companyId }
  })

  // Dernières transactions
  const recentTransactions = await prisma.inventoryTransaction.findMany({
    where: { product: { companyId } },
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { product: true, fromLocation: true, toLocation: true }
  })

  return (
    <div>
      <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {dict.warehouse.dashboardTitle}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{dict.warehouse.dashboardSubtitle}</p>
      </div>

      <div className="dashboard-grid">
        <div className="card stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">{dict.warehouse.todaysMovements}</span>
          </div>
          <div className="stat-value">{todaysMovements} {dict.warehouse.flux}</div>
          <div className="stat-card-bar" style={{ backgroundColor: '#10b981' }}></div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">{dict.warehouse.outOfStock}</span>
          </div>
          <div className="stat-value" style={{ color: lowStockProducts.length > 0 ? '#ea580c' : 'inherit' }}>{lowStockProducts.length}</div>
          <div className="stat-card-bar" style={{ backgroundColor: '#f59e0b' }}></div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">{dict.warehouse.locations}</span>
          </div>
          <div className="stat-value">{locationsCount}</div>
          <div className="stat-card-bar" style={{ backgroundColor: '#3b82f6' }}></div>
        </div>
      </div>

      <div className="data-grid" style={{ marginTop: '2rem' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#0369a1' }}>{dict.warehouse.recentMovements}</h2>
            <Link href="/inventory/transactions" className="btn btn-neutral" style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}>{dict.warehouse.viewAll}</Link>
          </div>
          
          <div className="erp-table-container">
            <table className="erp-table" style={{ fontSize: '0.85rem' }}>
              <thead>
                <tr>
                  <th>{dict.warehouse.tableProduct}</th>
                  <th>{dict.warehouse.tableType}</th>
                  <th>{dict.warehouse.tableQty}</th>
                  <th>{dict.warehouse.tableSourceDest}</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map(tx => (
                  <tr key={tx.id}>
                    <td style={{ fontWeight: 600 }}>{tx.product.name}</td>
                    <td>
                      <span className={`badge ${tx.type === 'IN' ? 'badge-success' : tx.type === 'OUT' ? 'badge-danger' : 'badge-warning'}`}>
                        {tx.type}
                      </span>
                    </td>
                    <td>{tx.quantity}</td>
                    <td>
                      {tx.fromLocation ? tx.fromLocation.name : dict.warehouse.newStock} ➔ {tx.toLocation ? tx.toLocation.name : dict.warehouse.out}
                    </td>
                  </tr>
                ))}
                {recentTransactions.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center' }}>{dict.warehouse.noRecentMovements}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: '1.5rem', fontWeight: 600 }}>{dict.warehouse.globalOutOfStock}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {lowStockProducts.length > 0 ? lowStockProducts.map((p, idx) => (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: idx !== lowStockProducts.length - 1 ? '1px solid var(--border-color)' : 'none', paddingBottom: idx !== lowStockProducts.length - 1 ? '1.5rem' : '0' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{dict.warehouse.ref} {p.reference || '-'}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: p.stock === 0 ? '#dc2626' : '#ea580c' }}>
                    {p.stock} {dict.warehouse.remaining}
                  </span>
                </div>
              </div>
            )) : (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{dict.warehouse.noOutOfStock}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
