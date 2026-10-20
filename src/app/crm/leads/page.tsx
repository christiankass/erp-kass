import { getLeads, createLead, convertLeadToCustomer } from "@/app/sales-actions"

const statusColors: Record<string, { bg: string; color: string; label: string }> = {
  NEW:       { bg: '#e0f2fe', color: '#075985', label: 'Nouveau' },
  QUALIFIED: { bg: '#dcfce7', color: '#166534', label: 'Qualifié' },
  LOST:      { bg: '#fee2e2', color: '#991b1b', label: 'Perdu' },
}

export default async function LeadsPage() {
  const leads = await getLeads()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Prospects (CRM)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Gérez vos opportunités commerciales</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem', alignItems: 'start' }}>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Liste des prospects ({leads.length})</h2>
          </div>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Contact</th>
                  <th>Entreprise</th>
                  <th>Email / Tél.</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {leads.map(lead => {
                  const s = statusColors[lead.status] || { bg: '#f1f5f9', color: '#475569', label: lead.status }
                  return (
                    <tr key={lead.id}>
                      <td style={{ fontWeight: 600 }}>{lead.name}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{lead.companyName || '—'}</td>
                      <td>
                        <div style={{ fontSize: '0.9rem' }}>{lead.email || '—'}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{lead.phone || ''}</div>
                      </td>
                      <td>
                        <span style={{ padding: '0.25rem 0.65rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: s.bg, color: s.color }}>
                          {s.label}
                        </span>
                      </td>
                      <td>
                        {lead.status === 'NEW' && (
                          <form action={async () => { "use server"; await convertLeadToCustomer(lead.id) }}>
                            <button type="submit" className="btn" style={{ background: '#e0f2fe', color: '#0284c7', fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
                              → Convertir
                            </button>
                          </form>
                        )}
                        {lead.status === 'QUALIFIED' && (
                          <span style={{ fontSize: '0.8rem', color: '#166534', fontWeight: 600 }}>✓ Client</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
                {leads.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
                    Aucun prospect. Ajoutez-en un ci-contre.
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Nouveau Prospect</h2>
          <form action={createLead} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">Nom du contact *</label>
              <input type="text" name="name" className="form-input" placeholder="Jean Martin" required />
            </div>
            <div>
              <label className="form-label">Nom de l&apos;entreprise</label>
              <input type="text" name="companyName" className="form-input" placeholder="Entreprise SARL" />
            </div>
            <div>
              <label className="form-label">Email</label>
              <input type="email" name="email" className="form-input" placeholder="jean@entreprise.com" />
            </div>
            <div>
              <label className="form-label">Téléphone</label>
              <input type="tel" name="phone" className="form-input" placeholder="+243 XX XXX XXXX" />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              Ajouter le prospect
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
