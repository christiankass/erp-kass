import { getSuppliers, getPurchaseOrders, updatePurchaseOrderStatus } from "@/app/purchases-actions"
import Link from "next/link"

const statusMap: Record<string, { label: string; badge: string }> = {
  DRAFT:    { label: 'Brouillon', badge: 'badge-warning' },
  SENT:     { label: 'Envoyé',    badge: 'badge-info' },
  RECEIVED: { label: 'Réceptionné', badge: 'badge-success' },
}

export default async function PurchaseOrdersPage() {
  const orders = await getPurchaseOrders()
  const suppliers = await getSuppliers()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Bons de Commande</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Gérez vos commandes fournisseurs</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start' }}>

        {/* Liste */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Historique des commandes ({orders.length})</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Fournisseur</th>
                  <th>Montant</th>
                  <th>Statut</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => {
                  const s = statusMap[order.status] || { label: order.status, badge: 'badge-warning' }
                  return (
                    <tr key={order.id}>
                      <td style={{ fontWeight: 600 }}>{order.reference}</td>
                      <td>{order.supplier.name}</td>
                      <td>{order.total.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</td>
                      <td><span className={`badge ${s.badge}`}>{s.label}</span></td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {new Date(order.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          {order.status === 'DRAFT' && (
                            <form action={async () => { "use server"; await updatePurchaseOrderStatus(order.id, 'SENT') }}>
                              <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}>Envoyer</button>
                            </form>
                          )}
                          {order.status === 'SENT' && (
                            <form action={async () => { "use server"; await updatePurchaseOrderStatus(order.id, 'RECEIVED') }}>
                              <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', background: '#dcfce7', color: '#166534' }}>Réceptionner</button>
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {orders.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>Aucun bon de commande.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Formulaire création */}
        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Nouveau Bon de Commande</h2>
          {suppliers.length === 0 ? (
            <div style={{ padding: '1rem', background: '#fef9c3', borderRadius: '8px', color: '#713f12', fontSize: '0.9rem' }}>
              ⚠️ Ajoutez d&apos;abord un <Link href="/purchases/suppliers" style={{ color: 'var(--primary-color)', fontWeight: 600 }}>fournisseur</Link> avant de créer un bon de commande.
            </div>
          ) : (
            <form action={async (formData: FormData) => {
              "use server"
              const { createDraftPurchaseOrder } = await import("@/app/purchases-actions")
              await createDraftPurchaseOrder(formData)
            }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label">Fournisseur *</label>
                <select name="supplierId" className="form-select" required>
                  <option value="">-- Choisir un fournisseur --</option>
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Référence interne</label>
                <input type="text" name="reference" className="form-input" placeholder="BC-2026-001 (auto si vide)" />
              </div>
              <div>
                <label className="form-label">Notes</label>
                <textarea name="notes" className="form-input" rows={2} placeholder="Délai de livraison, conditions..." style={{ resize: 'vertical' }} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Créer le bon de commande
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  )
}
