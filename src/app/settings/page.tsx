import { getRoles, createRole } from "@/app/actions"
import { getCompanyInfo, updateCompanyInfo } from "@/app/settings-actions"
import Link from "next/link"
import { CURRENCIES } from "@/lib/invoicing"

export default async function SettingsPage() {
  const roles = await getRoles()
  const company = await getCompanyInfo()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Paramètres de l&apos;Entreprise</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Configuration de votre espace et des informations légales</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>

        {/* Profil entreprise & Facturation */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Profil de l&apos;entreprise (Facturation)</h2>
          <form action={updateCompanyInfo} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Nom de l&apos;entreprise *</label>
              <input type="text" name="name" className="form-input" defaultValue={company?.name} required />
            </div>
            
            <div style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Adresse complète</label>
              <textarea name="address" className="form-input" rows={2} defaultValue={company?.address || ''} placeholder="123 Rue de la République&#10;75001 Paris, France" />
            </div>

            <div>
              <label className="form-label">Numéro SIRET / RCCM</label>
              <input type="text" name="siret" className="form-input" defaultValue={company?.siret || ''} placeholder="123 456 789 00012" />
            </div>

            <div>
              <label className="form-label">Coordonnées Bancaires (IBAN)</label>
              <input type="text" name="iban" className="form-input" defaultValue={company?.iban || ''} placeholder="FR76 1234 5678 9012 3456 7890 123" />
            </div>

            <div>
              <label className="form-label">Devise de facturation</label>
              <select name="currency" className="form-select" defaultValue={company?.currency || 'CDF'}>
                {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
              </select>
            </div>

            <div>
              <label className="form-label">Taux de TVA par défaut (%)</label>
              <input type="number" name="defaultTaxRate" className="form-input" min="0" max="100" step="0.01" defaultValue={company?.defaultTaxRate ?? 16} />
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Mentions légales (Pied de facture)</label>
              <textarea name="invoiceNotes" className="form-input" rows={2} defaultValue={company?.invoiceNotes || ''} placeholder="Paiement exigible à réception.&#10;TVA non applicable, art. 293 B du CGI." />
            </div>

            <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">Enregistrer les paramètres</button>
            </div>
          </form>
        </div>

        {/* Rôles */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Rôles & Permissions (RBAC)</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '2rem', alignItems: 'start' }}>
            <div className="erp-table-container">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Nom du Rôle</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {roles.map(role => (
                    <tr key={role.id}>
                      <td>
                        <span style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '0.9rem', padding: '0.25rem 0.75rem', background: 'var(--primary-light)', color: 'var(--primary-dark)', borderRadius: '6px' }}>
                          {role.name}
                        </span>
                      </td>
                      <td>
                        <Link href={`/settings/roles/${role.id}`} className="btn" style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
                          Gérer les permissions →
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {roles.length === 0 && (
                    <tr><td colSpan={2} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Aucun rôle créé.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ background: 'var(--bg-color)', borderRadius: '12px', padding: '1.25rem' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem' }}>Nouveau rôle</h3>
              <form action={createRole} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <input type="text" name="name" className="form-input" placeholder="Ex: COMPTABLE" required />
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Créer</button>
              </form>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
