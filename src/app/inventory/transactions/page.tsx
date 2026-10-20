import { getInventoryTransactions, createInventoryTransaction } from "@/app/purchases-actions"
import { getProducts } from "@/app/sales-actions"

const typeMap: Record<string, { label: string; bg: string; color: string }> = {
  PURCHASE:   { label: 'Entrée fournisseur', bg: '#dcfce7', color: '#166534' },
  SALE:       { label: 'Sortie client',       bg: '#fee2e2', color: '#991b1b' },
  ADJUSTMENT: { label: 'Ajustement',          bg: '#fef3c7', color: '#92400e' },
}

export default async function InventoryTransactionsPage() {
  const transactions = await getInventoryTransactions()
  const products = await getProducts()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mouvements de Stock</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Historique des entrées, sorties et ajustements</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem', alignItems: 'start' }}>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Historique ({transactions.length})</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Produit</th>
                  <th>Type</th>
                  <th>Quantité</th>
                  <th>Motif</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(t => {
                  const m = typeMap[t.type] || { label: t.type, bg: '#f1f5f9', color: '#475569' }
                  return (
                    <tr key={t.id}>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {new Date(t.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td style={{ fontWeight: 600 }}>{t.product.name}</td>
                      <td>
                        <span style={{ padding: '0.25rem 0.65rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: m.bg, color: m.color }}>
                          {m.label}
                        </span>
                      </td>
                      <td style={{ fontWeight: 700, color: t.quantity > 0 ? '#166534' : '#991b1b', fontSize: '1rem' }}>
                        {t.quantity > 0 ? `+${t.quantity}` : t.quantity}
                      </td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{t.description || '—'}</td>
                    </tr>
                  )
                })}
                {transactions.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>Aucun mouvement enregistré.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Nouvel Ajustement</h2>
          {products.length === 0 ? (
            <div style={{ padding: '1rem', background: '#fef9c3', borderRadius: '8px', color: '#713f12', fontSize: '0.9rem' }}>
              ⚠️ Aucun produit dans votre catalogue. Ajoutez-en d&apos;abord dans <strong>Ventes → Produits</strong>.
            </div>
          ) : (
            <form action={createInventoryTransaction} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label">Produit *</label>
                <select name="productId" className="form-select" required>
                  <option value="">-- Choisir un produit --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} — Stock actuel : {p.stock}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Quantité (+ entrée / - sortie) *</label>
                <input type="number" name="quantity" className="form-input" placeholder="+10 ou -5" required />
              </div>
              <div>
                <label className="form-label">Type de mouvement *</label>
                <select name="type" className="form-select" required>
                  <option value="ADJUSTMENT">Ajustement Manuel</option>
                  <option value="PURCHASE">Réception Fournisseur</option>
                  <option value="SALE">Sortie Client</option>
                </select>
              </div>
              <div>
                <label className="form-label">Motif</label>
                <input type="text" name="description" className="form-input" placeholder="Raison du mouvement..." />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                Enregistrer le mouvement
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  )
}
