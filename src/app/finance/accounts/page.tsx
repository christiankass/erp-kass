import { getAccounts, createAccount } from "@/app/finance-actions"

const typeLabels: Record<string, string> = {
  ASSET:     'Actif',
  LIABILITY: 'Passif',
  EQUITY:    'Capitaux Propres',
  REVENUE:   'Produits',
  EXPENSE:   'Charges',
}

const typeBadges: Record<string, string> = {
  ASSET:     'badge-success',
  LIABILITY: 'badge-danger',
  EQUITY:    'badge-info',
  REVENUE:   'badge-info',
  EXPENSE:   'badge-warning',
}

export default async function AccountsPage() {
  const accounts = await getAccounts()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Plan Comptable</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Structure comptable de votre entreprise</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem', alignItems: 'start' }}>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Comptes ({accounts.length})</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Nom du Compte</th>
                  <th>Type</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map(a => (
                  <tr key={a.id}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1rem', color: 'var(--primary-dark)' }}>{a.code}</span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{a.name}</td>
                    <td>
                      <span className={`badge ${typeBadges[a.type] || 'badge-warning'}`}>
                        {typeLabels[a.type] || a.type}
                      </span>
                    </td>
                  </tr>
                ))}
                {accounts.length === 0 && (
                  <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
                    Plan comptable vide. Commencez par créer vos comptes ci-contre.
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Nouveau Compte</h2>
          <form action={createAccount} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">Code comptable *</label>
              <input type="text" name="code" className="form-input" placeholder="411" required />
              <small style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Ex: 411 = Clients, 401 = Fournisseurs</small>
            </div>
            <div>
              <label className="form-label">Nom du compte *</label>
              <input type="text" name="name" className="form-input" placeholder="Clients" required />
            </div>
            <div>
              <label className="form-label">Type de compte</label>
              <select name="type" className="form-select">
                <option value="ASSET">Actif</option>
                <option value="LIABILITY">Passif</option>
                <option value="EQUITY">Capitaux Propres</option>
                <option value="REVENUE">Produits (Revenus)</option>
                <option value="EXPENSE">Charges (Dépenses)</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              Ajouter au plan
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
