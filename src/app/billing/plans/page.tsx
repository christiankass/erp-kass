import { createPlan, getBillingSettings, getPlans, setPlanActive } from "@/app/billing-actions"
import ActionForm from "@/components/billing/ActionForm"
import ActionButton from "@/components/billing/ActionButton"
import { BILLING_INTERVALS } from "@/lib/billing"
import { formatMoney } from "@/lib/invoicing"

export default async function PlansPage() {
  const [plans, settings] = await Promise.all([getPlans(), getBillingSettings()])
  const currency = settings?.currency || "CDF"

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Formules d&apos;abonnement</h1>
          <p style={{ color: "var(--text-secondary)" }}>Les offres que vous vendez par abonnement : prix HT, TVA et périodicité de facturation.</p>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "flex-start" }}>
        <ActionForm action={createPlan} success="Formule créée" submitLabel="Créer la formule" style={{ flex: "1 1 300px" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem" }}>Nouvelle formule</h2>
          <div className="form-group">
            <label className="form-label">Nom *</label>
            <input name="name" className="form-input" required placeholder="Ex. Maintenance informatique" />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <input name="description" className="form-input" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Prix HT par période ({currency}) *</label>
              <input name="price" type="number" min="0" step="0.01" className="form-input" required />
            </div>
            <div className="form-group">
              <label className="form-label">TVA (%)</label>
              <input name="taxRate" type="number" min="0" max="100" step="0.01" className="form-input" defaultValue={settings?.defaultTaxRate ?? 16} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Périodicité *</label>
            <select name="interval" className="form-select" defaultValue="MONTHLY">
              {Object.entries(BILLING_INTERVALS).map(([key, v]) => <option key={key} value={key}>{v.label}</option>)}
            </select>
          </div>
        </ActionForm>

        <div className="card" style={{ flex: "2 1 520px", minWidth: 0 }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1rem" }}>Formules ({plans.length})</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr><th>Formule</th><th>Périodicité</th><th>Prix HT</th><th>TVA</th><th>Abonnés actifs</th><th>Statut</th><th></th></tr>
              </thead>
              <tbody>
                {plans.map(plan => (
                  <tr key={plan.id} style={{ opacity: plan.active ? 1 : 0.6 }}>
                    <td style={{ fontWeight: 600 }}>
                      {plan.name}
                      {plan.description && <span style={{ display: "block", fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 400 }}>{plan.description}</span>}
                    </td>
                    <td>{BILLING_INTERVALS[plan.interval]?.label || plan.interval}</td>
                    <td>{formatMoney(plan.price, currency)}</td>
                    <td>{plan.taxRate} %</td>
                    <td>{plan._count.subscriptions}</td>
                    <td><span className={`badge ${plan.active ? "badge-success" : "badge-info"}`}>{plan.active ? "En vente" : "Archivée"}</span></td>
                    <td>
                      <ActionButton action={setPlanActive.bind(null, plan.id, !plan.active)} success={plan.active ? "Formule archivée" : "Formule remise en vente"}
                        style={{ fontSize: "0.8rem", padding: "0.3rem 0.75rem" }}>
                        {plan.active ? "Archiver" : "Réactiver"}
                      </ActionButton>
                    </td>
                  </tr>
                ))}
                {plans.length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign: "center", color: "var(--text-secondary)", padding: "2rem" }}>Aucune formule. Créez-en une pour commencer à vendre des abonnements.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
