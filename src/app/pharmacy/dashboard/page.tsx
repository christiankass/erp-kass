import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import Link from "next/link"
import { getDictionary } from "@/lib/i18n/getDictionary"

export const dynamic = "force-dynamic"

export default async function PharmacyDashboard() {
  const session = await getServerSession(authOptions)
  const companyId = (session?.user as any)?.companyId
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
      <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {dict.pharmacy.dashboardTitle}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{dict.pharmacy.dashboardSubtitle}</p>
      </div>

      <div className="dashboard-grid">
        <div className="card stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">{dict.pharmacy.expiringLots}</span>
          </div>
          <div className="stat-value" style={{ color: expiringLots.length > 0 ? '#dc2626' : 'inherit' }}>{expiringLots.length}</div>
          <div className="stat-card-bar" style={{ backgroundColor: '#ef4444' }}></div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">{dict.pharmacy.outOfStock}</span>
          </div>
          <div className="stat-value">{lowStockProducts.length}</div>
          <div className="stat-card-bar" style={{ backgroundColor: '#f59e0b' }}></div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-header">
            <span className="stat-card-title">{dict.pharmacy.recentPrescriptions}</span>
          </div>
          <div className="stat-value">{recentPrescriptions.length}</div>
          <div className="stat-card-bar" style={{ backgroundColor: '#3b82f6' }}></div>
        </div>
      </div>

      <div className="data-grid" style={{ marginTop: '2rem' }}>
        <div className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: '1.5rem', fontWeight: 600, color: '#0369a1' }}>{dict.pharmacy.expiringLotsSection}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {expiringLots.length > 0 ? expiringLots.map((stock, idx) => {
              const isExpired = new Date(stock.expirationDate!) < new Date()
              return (
                <div key={stock.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: idx !== expiringLots.length - 1 ? '1px solid var(--border-color)' : 'none', paddingBottom: idx !== expiringLots.length - 1 ? '1.5rem' : '0' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{stock.product.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{dict.pharmacy.lot} {stock.batchNumber}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: isExpired ? '#dc2626' : '#ea580c' }}>
                      {new Date(stock.expirationDate!).toLocaleDateString('fr-FR')}
                    </span>
                    <span className={`badge ${isExpired ? 'badge-danger' : 'badge-warning'}`}>
                      {isExpired ? dict.pharmacy.expired : dict.pharmacy.close}
                    </span>
                  </div>
                </div>
              )
            }) : (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{dict.pharmacy.noExpiringLots}</p>
            )}
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: '1.5rem', fontWeight: 600 }}>{dict.pharmacy.recentPrescriptions}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {recentPrescriptions.length > 0 ? recentPrescriptions.map((presc, idx) => (
              <div key={presc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: idx !== recentPrescriptions.length - 1 ? '1px solid var(--border-color)' : 'none', paddingBottom: idx !== recentPrescriptions.length - 1 ? '1.5rem' : '0' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{presc.customer.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{dict.pharmacy.dr} {presc.doctorName || dict.pharmacy.notSpecified}</div>
                </div>
                <Link href={`/pharmacy/patients/${presc.customerId}`} className="btn btn-neutral" style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }}>
                  {dict.pharmacy.btnView}
                </Link>
              </div>
            )) : (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{dict.pharmacy.noRecentPrescriptions}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
