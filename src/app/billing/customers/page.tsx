import Link from "next/link"
import { createBillingCustomer, getBillingCustomers, getBillingSettings } from "@/app/billing-actions"
import ActionForm from "@/components/billing/ActionForm"
import { formatMoney, round2 } from "@/lib/invoicing"

export default async function BillingCustomersPage() {
  const [customers, settings] = await Promise.all([getBillingCustomers(), getBillingSettings()])
  const currency = settings?.currency || "CDF"

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Clients</h1>
          <p style={{ color: "var(--text-secondary)" }}>Vos clients, leurs abonnements actifs et ce qu&apos;ils vous doivent.</p>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "flex-start" }}>
        <ActionForm action={createBillingCustomer} success="Client ajouté" submitLabel="Ajouter le client" style={{ flex: "1 1 300px" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem" }}>Nouveau client</h2>
          <div className="form-group">
            <label className="form-label">Nom ou raison sociale *</label>
            <input name="name" className="form-input" required />
          </div>
          <div className="form-group">
            <label className="form-label">Téléphone</label>
            <input name="phone" className="form-input" placeholder="+243 …" />
          </div>
          <div className="form-group">
            <label className="form-label">E-mail</label>
            <input name="email" type="email" className="form-input" />
          </div>
        </ActionForm>

        <div className="card" style={{ flex: "2 1 520px", minWidth: 0 }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem" }}>Clients ({customers.length})</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr><th>Client</th><th>Téléphone</th><th>E-mail</th><th>Abonnements actifs</th><th>Reste à payer</th><th></th></tr>
              </thead>
              <tbody>
                {customers.map(c => {
                  const balance = round2(c.invoices.reduce((s, i) => s + i.total - i.amountPaid, 0))
                  return (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 600 }}>{c.name}</td>
                      <td>{c.phone || "—"}</td>
                      <td>{c.email || "—"}</td>
                      <td>{c.subscriptions.length}</td>
                      <td style={{ fontWeight: balance > 0 ? 700 : undefined }}>{formatMoney(balance, currency)}</td>
                      <td>
                        <Link href={`/billing/subscriptions/new?customerId=${c.id}`} className="btn" style={{ fontSize: "0.8rem", padding: "0.3rem 0.75rem" }}>+ Abonnement</Link>
                      </td>
                    </tr>
                  )
                })}
                {customers.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: "center", color: "var(--text-secondary)", padding: "2rem" }}>Aucun client.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
