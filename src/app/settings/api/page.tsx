import { getApiTokens, createApiToken, revokeApiToken } from "@/app/settings-actions"

export default async function ApiSettingsPage() {
  const tokens = await getApiTokens()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Intégrations & API (Portails)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Gérez vos clés d&apos;accès API et Webhooks</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem' }}>
        
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Jetons d&apos;API Actifs</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Nom de l&apos;application</th>
                  <th>Jeton (Masqué)</th>
                  <th>Créé le</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {tokens.map(t => (
                  <tr key={t.id}>
                    <td style={{ fontWeight: 500 }}>{t.name}</td>
                    <td>
                      <span style={{ fontFamily: 'monospace', color: 'var(--text-secondary)', background: '#f1f5f9', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>
                        {t.token.substring(0, 12)}...
                      </span>
                    </td>
                    <td>{t.createdAt.toLocaleDateString('fr-FR')}</td>
                    <td>
                      <form action={async () => { "use server"; await revokeApiToken(t.id); }}>
                        <button type="submit" className="btn" style={{ background: '#fee2e2', color: '#b91c1c', fontSize: '0.875rem' }}>Révoquer</button>
                      </form>
                    </td>
                  </tr>
                ))}
                {tokens.length === 0 && (
                  <tr><td colSpan={4} style={{textAlign: 'center'}}>Aucun jeton d&apos;API généré.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Générer un Jeton</h2>
          <form action={createApiToken}>
            <div className="form-group">
              <label className="form-label">Nom de l&apos;intégration</label>
              <input type="text" name="name" className="form-input" placeholder="ex: Application Mobile" required />
            </div>
            
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>Générer la Clé Sécurisée</button>
          </form>
          <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <strong>Note :</strong> La clé générée commencera par <code>sk_live_</code> et contiendra 48 caractères hexadécimaux aléatoires.
          </div>
        </div>

      </div>
    </div>
  )
}
