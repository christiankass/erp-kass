import { getSuppliers, createSupplier } from "@/app/purchases-actions"

export default async function SuppliersPage() {
  const suppliers = await getSuppliers()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Fournisseurs</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Gérez votre chaîne d&apos;approvisionnement</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem', alignItems: 'start' }}>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Liste ({suppliers.length})</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Fournisseur</th>
                  <th>Email</th>
                  <th>Téléphone</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-dark)', fontWeight: 700, fontSize: '0.8rem' }}>
                          {s.name.substring(0, 2).toUpperCase()}
                        </div>
                        {s.name}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{s.email || '—'}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{s.phone || '—'}</td>
                  </tr>
                ))}
                {suppliers.length === 0 && (
                  <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>Aucun fournisseur enregistré.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Ajouter un fournisseur</h2>
          <form action={createSupplier} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">Nom / Raison sociale *</label>
              <input type="text" name="name" className="form-input" placeholder="Fournisseur SARL" required />
            </div>
            <div>
              <label className="form-label">Email</label>
              <input type="email" name="email" className="form-input" placeholder="contact@fournisseur.com" />
            </div>
            <div>
              <label className="form-label">Téléphone</label>
              <input type="tel" name="phone" className="form-input" placeholder="+243 XX XXX XXXX" />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              Ajouter le fournisseur
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
