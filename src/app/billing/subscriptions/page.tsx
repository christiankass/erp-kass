import Link from "next/link"
import { getSubscriptions } from "@/app/billing-actions"
import { BILLING_INTERVALS, SUBSCRIPTION_STATUSES, formatDay } from "@/lib/billing"
import { formatMoney, round2 } from "@/lib/invoicing"
import { getBillingSettings } from "@/app/billing-actions"

export default async function SubscriptionsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams
  const [all, settings] = await Promise.all([getSubscriptions(), getBillingSettings()])
  const currency = settings?.currency || "CDF"
  const subs = status ? all.filter(s => s.status === status) : all

  const filters = [{ key: "", label: "Tous" }, ...Object.entries(SUBSCRIPTION_STATUSES).map(([key, v]) => ({ key, label: v.label }))]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Abonnements clients</h1>
          <p style={{ color: "var(--text-secondary)" }}>Chaque abonnement génère une facture au début de chaque période.</p>
        </div>
        <Link href="/billing/subscriptions/new" className="btn btn-primary">+ Nouvel abonnement</Link>
      </div>

      <div className="card">
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
          {filters.map(f => (
            <Link key={f.key} href={f.key ? `/billing/subscriptions?status=${f.key}` : "/billing/subscriptions"}
              className={(status || "") === f.key ? "btn btn-primary" : "btn"} style={{ fontSize: "0.8rem", padding: "0.3rem 0.75rem" }}>
              {f.label}
            </Link>
          ))}
        </div>

        <div className="erp-table-container">
          <table className="erp-table">
            <thead>
              <tr><th>Réf.</th><th>Client</th><th>Formule</th><th>Montant HT / période</th><th>Prochaine facture</th><th>Statut</th></tr>
            </thead>
            <tbody>
              {subs.map(sub => {
                const s = SUBSCRIPTION_STATUSES[sub.status] || { label: sub.status, badge: "badge-info" }
                return (
                  <tr key={sub.id}>
                    <td style={{ fontWeight: 700 }}>
                      <Link href={`/billing/subscriptions/${sub.id}`} style={{ color: "var(--primary-color)", textDecoration: "none" }}>{sub.reference}</Link>
                    </td>
                    <td>{sub.customer.name}</td>
                    <td>{sub.plan.name} <span style={{ color: "var(--text-secondary)", fontSize: "0.8rem" }}>· {BILLING_INTERVALS[sub.plan.interval]?.label}</span></td>
                    <td style={{ fontWeight: 600 }}>{formatMoney(round2(sub.quantity * sub.unitPrice), currency)}{sub.quantity > 1 && <span style={{ color: "var(--text-secondary)", fontSize: "0.8rem", fontWeight: 400 }}> ({sub.quantity} × {formatMoney(sub.unitPrice, currency)})</span>}</td>
                    <td>{formatDay(sub.nextBillingDate)}</td>
                    <td><span className={`badge ${s.badge}`}>{s.label}</span></td>
                  </tr>
                )
              })}
              {subs.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: "center", color: "var(--text-secondary)", padding: "2rem" }}>Aucun abonnement.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
