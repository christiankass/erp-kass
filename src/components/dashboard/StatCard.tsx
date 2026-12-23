import type { ReactNode } from "react"

export function StatCard({ title, value, color, sub }: { title: string; value: ReactNode; color: string; sub?: ReactNode }) {
  return (
    <div className="card stat-card">
      <div className="stat-card-header">
        <span className="stat-card-title">{title}</span>
      </div>
      <div className="stat-value" style={{ overflowWrap: "anywhere" }}>
        {value}
        {sub && <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>{sub}</span>}
      </div>
      <div className="stat-card-bar" style={{ backgroundColor: color }}></div>
    </div>
  )
}

export function DashboardHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{title}</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{subtitle}</p>
    </div>
  )
}

export function ListCard({ title, empty, children, isEmpty }: { title: string; empty: string; isEmpty: boolean; children: ReactNode }) {
  return (
    <div className="card">
      <h2 style={{ fontSize: '1rem', marginBottom: '1.5rem', fontWeight: 600 }}>{title}</h2>
      {isEmpty ? (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{empty}</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>{children}</div>
      )}
    </div>
  )
}

export function ListRow({ primary, secondary, right }: { primary: ReactNode; secondary?: ReactNode; right?: ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
      <div>
        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{primary}</div>
        {secondary && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{secondary}</div>}
      </div>
      {right}
    </div>
  )
}

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount)
