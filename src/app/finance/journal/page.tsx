import React from 'react'
import { getJournalEntries, createJournalEntry, getAccounts } from "@/app/finance-actions"
import { getCompanyInfo } from "@/app/settings-actions"
import { formatMoney } from "@/lib/invoicing"

export default async function JournalPage() {
  const entries = await getJournalEntries()
  const accounts = await getAccounts()
  const company = await getCompanyInfo()
  const money = (n: number) => formatMoney(n, company?.currency || 'CDF')

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Journal Comptable</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Enregistrement des écritures en partie double</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 370px', gap: '2rem' }}>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Écritures du Journal</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Date & Réf.</th>
                  <th>Compte</th>
                  <th style={{ textAlign: 'right' }}>Débit</th>
                  <th style={{ textAlign: 'right' }}>Crédit</th>
                </tr>
              </thead>
              <tbody>
                {entries.map(entry => (
                  <React.Fragment key={entry.id}>
                    <tr style={{ backgroundColor: '#f8fafc' }}>
                      <td colSpan={4} style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--primary-dark)' }}>
                        {new Date(entry.date).toLocaleDateString('fr-FR')} — {entry.reference}
                        <span style={{ fontWeight: 400, marginLeft: '1rem', color: 'var(--text-secondary)' }}>{entry.description}</span>
                      </td>
                    </tr>
                    {entry.lines.map(line => (
                      <tr key={line.id}>
                        <td></td>
                        <td style={{ paddingLeft: line.credit > 0 ? '2rem' : '1rem', fontSize: '0.9rem' }}>
                          <span style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>[{line.account.code}]</span> {line.account.name}
                        </td>
                        <td style={{ textAlign: 'right', color: line.debit > 0 ? '#166534' : 'inherit', fontWeight: line.debit > 0 ? 600 : 400 }}>
                          {line.debit > 0 ? money(line.debit) : '—'}
                        </td>
                        <td style={{ textAlign: 'right', color: line.credit > 0 ? '#991b1b' : 'inherit', fontWeight: line.credit > 0 ? 600 : 400 }}>
                          {line.credit > 0 ? money(line.credit) : '—'}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
                {entries.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>Aucune écriture comptable.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Saisir une écriture</h2>
          {accounts.length === 0 ? (
            <div style={{ padding: '1rem', background: '#fef9c3', borderRadius: '8px', color: '#713f12', fontSize: '0.9rem' }}>
              ⚠️ Créez d&apos;abord des comptes dans le Plan Comptable.
            </div>
          ) : (
            <form action={createJournalEntry} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label">Date de l&apos;écriture</label>
                <input type="date" name="date" className="form-input" defaultValue={new Date().toISOString().split('T')[0]} required />
              </div>
              <div>
                <label className="form-label">Référence Pièce</label>
                <input type="text" name="reference" className="form-input" placeholder="FAC-2026-001" required />
              </div>
              <div>
                <label className="form-label">Libellé</label>
                <input type="text" name="description" className="form-input" placeholder="Description de l'opération" />
              </div>
              <hr style={{ borderColor: 'var(--border-color)' }} />
              <div>
                <label className="form-label">Compte à Débiter</label>
                <select name="debitAccountId" className="form-select" required>
                  <option value="">-- Choisir un compte --</option>
                  {accounts.map(a => <option key={a.id} value={a.id}>[{a.code}] {a.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Compte à Créditer</label>
                <select name="creditAccountId" className="form-select" required>
                  <option value="">-- Choisir un compte --</option>
                  {accounts.map(a => <option key={a.id} value={a.id}>[{a.code}] {a.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Montant (€)</label>
                <input type="number" step="0.01" min="0.01" name="amount" className="form-input" required />
                <small style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Montant appliqué au débit ET au crédit (partie double)</small>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                Enregistrer l&apos;écriture
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  )
}
