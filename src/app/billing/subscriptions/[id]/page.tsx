import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { billSubscriptionNow, cancelSubscription, getBillingSettings, getSubscriptionById, pauseSubscription, resumeSubscription } from "@/app/billing-actions"
import ActionButton from "@/components/billing/ActionButton"
import { BILLING_INTERVALS, SUBSCRIPTION_STATUSES, billingPeriod, formatDay } from "@/lib/billing"
import { INVOICE_STATUSES, formatMoney, invoiceTotals, round2 } from "@/lib/invoicing"

export default async function SubscriptionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [sub, settings] = await Promise.all([getSubscriptionById(id), getBillingSettings()])
  if (!sub) notFound()

  const status = SUBSCRIPTION_STATUSES[sub.status] || { label: sub.status, badge: "badge-info" }
  const totals = invoiceTotals([{ quantity: sub.quantity, unitPrice: sub.unitPrice, taxRate: sub.taxRate }])
  const currency = sub.invoices[0]?.currency || settings?.currency || "CDF"
  const money = (n: number) => formatMoney(n, currency)
  const next = sub.status === "ACTIVE" && sub.nextBillingDate ? billingPeriod(sub.startDate, sub.plan.interval, sub.cyclesDone) : null
  const open = sub.invoices.filter(i => i.status === "SENT" || i.status === "PARTIALLY_PAID")
  const due = round2(open.reduce((s, i) => s + i.total - i.amountPaid, 0))
  const small = { fontSize: "0.8rem", color: "var(--text-secondary)" }

  const info: [string, React.ReactNode][] = [
    ["Client", sub.customer.name],
    ["Formule", `${sub.plan.name} · ${BILLING_INTERVALS[sub.plan.interval]?.label}`],
    ["Montant par période", <>{money(totals.total)} TTC <span style={small}>({sub.quantity} × {money(sub.unitPrice)} HT, TVA {sub.taxRate} %)</span></>],
    ["Début", formatDay(sub.startDate)],
    ["Date de fin", sub.endDate ? formatDay(sub.endDate) : "Sans date de fin"],
    ["Prochaine facture", next ? <>{formatDay(next.start)} <span style={small}>(période du {formatDay(next.start)} au {formatDay(next.end)})</span></> : "—"],
    ["Délai de paiement", `${sub.paymentTermDays} jours`],
    ["Validation des factures", sub.autoIssue ? "Automatique" : "Manuelle (brouillons)"],
    ["Reste à payer", money(due)],
  ]

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "1.5rem" }}>
        <div>
          <Link href="/billing/subscriptions" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)", textDecoration: "none", marginBottom: "0.5rem", fontSize: "0.9rem", fontWeight: 500 }}>
            <ArrowLeft size={16} /> Retour aux abonnements
          </Link>
          <h1 className="page-title">
            Abonnement {sub.reference}{" "}
            <span className={`badge ${status.badge}`} style={{ fontSize: "0.8rem", verticalAlign: "middle" }}>{status.label}</span>
          </h1>
          {sub.notes && <p style={{ color: "var(--text-secondary)", whiteSpace: "pre-line" }}>{sub.notes}</p>}
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          {sub.status === "ACTIVE" && (
            <>
              <ActionButton action={billSubscriptionNow.bind(null, sub.id)} success="Facture générée" className="btn btn-primary"
                confirmText={next ? `Facturer maintenant la période du ${formatDay(next.start)} au ${formatDay(next.end)} ?` : undefined}>
                Facturer la prochaine période
              </ActionButton>
              <ActionButton action={pauseSubscription.bind(null, sub.id)} success="Abonnement suspendu"
                confirmText="Suspendre l'abonnement ? Aucune facture ne sera générée pendant la suspension.">
                Suspendre
              </ActionButton>
            </>
          )}
          {sub.status === "PAUSED" && (
            <ActionButton action={resumeSubscription.bind(null, sub.id)} success="Abonnement repris" className="btn btn-primary"
              confirmText="Reprendre l'abonnement ? Les périodes passées pendant la suspension ne seront pas facturées.">
              Reprendre
            </ActionButton>
          )}
          {(sub.status === "ACTIVE" || sub.status === "PAUSED") && (
            <ActionButton action={cancelSubscription.bind(null, sub.id)} success="Abonnement résilié" style={{ background: "#fee2e2", color: "#991b1b" }}
              confirmText="Résilier l'abonnement ? Plus aucune facture ne sera générée. Les factures déjà émises restent dues.">
              Résilier
            </ActionButton>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem 2rem" }}>
          {info.map(([label, value]) => (
            <div key={label}>
              <div style={{ fontSize: "0.8rem", textTransform: "uppercase", color: "var(--text-secondary)", fontWeight: 700 }}>{label}</div>
              <div style={{ marginTop: "0.25rem", fontWeight: 500 }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem" }}>Factures de l&apos;abonnement ({sub.invoices.length})</h2>
        <div className="erp-table-container">
          <table className="erp-table">
            <thead>
              <tr><th>Facture</th><th>Période</th><th>Échéance</th><th>Montant TTC</th><th>Reste</th><th>Statut</th></tr>
            </thead>
            <tbody>
              {sub.invoices.map(inv => {
                const s = INVOICE_STATUSES[inv.status] || { label: inv.status, badge: "badge-info" }
                return (
                  <tr key={inv.id}>
                    <td style={{ fontWeight: 700 }}>
                      <Link href={`/billing/invoices/${inv.id}`} style={{ color: "var(--primary-color)", textDecoration: "none" }}>
                        {inv.status === "DRAFT" ? "Brouillon" : inv.reference}
                      </Link>
                    </td>
                    <td>{formatDay(inv.periodStart)} → {formatDay(inv.periodEnd)}</td>
                    <td>{inv.dueDate ? inv.dueDate.toLocaleDateString("fr-FR") : "—"}</td>
                    <td>{formatMoney(inv.total, inv.currency)}</td>
                    <td>{inv.status === "DRAFT" || inv.status === "CANCELLED" ? "—" : formatMoney(round2(inv.total - inv.amountPaid), inv.currency)}</td>
                    <td><span className={`badge ${s.badge}`}>{s.label}</span></td>
                  </tr>
                )
              })}
              {sub.invoices.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: "center", color: "var(--text-secondary)", padding: "2rem" }}>Aucune facture pour l&apos;instant.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
