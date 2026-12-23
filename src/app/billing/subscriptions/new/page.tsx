import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { prisma } from "@/lib/db"
import { getActiveCompanyId } from "@/lib/session"
import { createSubscription } from "@/app/billing-actions"
import ActionForm from "@/components/billing/ActionForm"
import { BILLING_INTERVALS, today } from "@/lib/billing"
import { formatMoney } from "@/lib/invoicing"

export default async function NewSubscriptionPage({ searchParams }: { searchParams: Promise<{ customerId?: string }> }) {
  const { customerId } = await searchParams
  const companyId = await getActiveCompanyId()
  const [company, customers, plans] = companyId ? await Promise.all([
    prisma.company.findUnique({ where: { id: companyId }, select: { currency: true } }),
    prisma.customer.findMany({ where: { companyId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.subscriptionPlan.findMany({ where: { companyId, active: true }, orderBy: { name: "asc" } }),
  ]) : [null, [], []]
  const currency = company?.currency || "CDF"

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "1.5rem" }}>
        <div>
          <Link href="/billing/subscriptions" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)", textDecoration: "none", marginBottom: "0.5rem", fontSize: "0.9rem", fontWeight: 500 }}>
            <ArrowLeft size={16} /> Retour aux abonnements
          </Link>
          <h1 className="page-title">Nouvel abonnement</h1>
          <p style={{ color: "var(--text-secondary)" }}>Si la date de début est aujourd&apos;hui ou passée, la première facture est générée tout de suite.</p>
        </div>
      </div>

      {plans.length === 0 || customers.length === 0 ? (
        <div className="card">
          <p style={{ marginBottom: "1rem" }}>Pour créer un abonnement, il faut au moins un client et une formule en vente.</p>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            {customers.length === 0 && <Link href="/billing/customers" className="btn btn-primary">Ajouter un client</Link>}
            {plans.length === 0 && <Link href="/billing/plans" className="btn btn-primary">Créer une formule</Link>}
          </div>
        </div>
      ) : (
        <ActionForm action={createSubscription} success="Abonnement créé" submitLabel="Créer l'abonnement" redirectBase="/billing/subscriptions" style={{ maxWidth: "760px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Client *</label>
              <select name="customerId" className="form-select" required defaultValue={customers.some(c => c.id === customerId) ? customerId : ""}>
                <option value="" disabled>-- Sélectionner un client --</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Formule *</label>
              <select name="planId" className="form-select" required defaultValue="">
                <option value="" disabled>-- Sélectionner une formule --</option>
                {plans.map(p => (
                  <option key={p.id} value={p.id}>{p.name} — {formatMoney(p.price, currency)} HT / {BILLING_INTERVALS[p.interval]?.label.toLowerCase()}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Quantité</label>
              <input name="quantity" type="number" min="1" step="1" defaultValue={1} className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Prix HT négocié ({currency})</label>
              <input name="unitPrice" type="number" min="0" step="0.01" className="form-input" placeholder="Prix de la formule" />
            </div>
            <div className="form-group">
              <label className="form-label">Date de début *</label>
              <input name="startDate" type="date" required defaultValue={today().toISOString().slice(0, 10)} className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Date de fin (facultatif)</label>
              <input name="endDate" type="date" className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Délai de paiement (jours)</label>
              <input name="paymentTermDays" type="number" min="0" max="365" defaultValue={15} className="form-input" />
            </div>
          </div>
          <div className="form-group">
            <label style={{ display: "flex", gap: "0.5rem", alignItems: "center", cursor: "pointer" }}>
              <input name="autoIssue" type="checkbox" defaultChecked />
              Valider automatiquement les factures (numéro définitif et écriture comptable). Décochez pour les relire en brouillon.
            </label>
          </div>
          <div className="form-group">
            <label className="form-label">Notes internes</label>
            <textarea name="notes" className="form-input" rows={2} />
          </div>
        </ActionForm>
      )}
    </div>
  )
}
