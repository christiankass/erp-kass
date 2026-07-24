import { getSalaryAdvances, requestSalaryAdvance, updateAdvanceStatus, getEmployees } from "@/app/hr-actions"
import Link from "next/link"

export default async function AdvancesPage() {
  const advances = await getSalaryAdvances()
  const employees = await getEmployees()

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Avances sur Salaire</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Gestion des demandes de prêts et d'avances sur salaire</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start' }}>
        
        {/* Liste des demandes */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Historique des demandes</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Employé</th>
                  <th>Date</th>
                  <th>Montant</th>
                  <th>Motif</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {advances.map(adv => (
                  <tr key={adv.id}>
                    <td style={{ fontWeight: 600 }}>{adv.employee.firstName} {adv.employee.lastName}</td>
                    <td>{adv.requestDate.toLocaleDateString('fr-FR')}</td>
                    <td style={{ fontWeight: 700 }}>{formatCurrency(adv.amount)}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{adv.reason || '—'}</td>
                    <td>
                      <span className={`badge ${adv.status === 'APPROVED' ? 'badge-success' : adv.status === 'REJECTED' ? 'badge-danger' : adv.status === 'PAID_BACK' ? 'badge-info' : 'badge-warning'}`}>
                        {adv.status === 'PENDING' ? 'EN ATTENTE' : adv.status === 'APPROVED' ? 'APPROUVÉE' : adv.status === 'REJECTED' ? 'REJETÉE' : 'REMBOURSÉE'}
                      </span>
                    </td>
                    <td>
                      {adv.status === 'PENDING' ? (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <form action={async () => { "use server"; await updateAdvanceStatus(adv.id, 'APPROVED') }}>
                            <button type="submit" className="btn" style={{ padding: '0.25rem 0.5rem', background: '#dcfce7', color: '#166534', border: 'none' }}>✓</button>
                          </form>
                          <form action={async () => { "use server"; await updateAdvanceStatus(adv.id, 'REJECTED') }}>
                            <button type="submit" className="btn" style={{ padding: '0.25rem 0.5rem', background: '#fee2e2', color: '#991b1b', border: 'none' }}>✕</button>
                          </form>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Verrouillé</span>
                      )}
                    </td>
                  </tr>
                ))}
                {advances.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                      Aucune demande d'avance enregistrée.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Formulaire de demande */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Nouvelle Demande</h2>
          <form action={requestSalaryAdvance} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">Employé *</label>
              <select name="employeeId" className="form-select" required>
                <option value="">Sélectionner un employé...</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="form-label">Montant demandé (€) *</label>
              <input type="number" name="amount" className="form-input" placeholder="Ex: 500" required min="1" step="10" />
            </div>

            <div>
              <label className="form-label">Motif de la demande</label>
              <textarea name="reason" className="form-input" placeholder="Raison de l'avance (optionnel)..." rows={3}></textarea>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>Soumettre la demande</button>
          </form>
        </div>
      </div>
    </div>
  )
}
