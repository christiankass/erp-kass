import { getCompaniesWithLicenses } from "@/app/admin-actions"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import LicenseGeneratorForm from "./LicenseGeneratorForm"

export default async function AdminLicensesPage() {
  const session = await getServerSession(authOptions)
  const isMainCompany = (session?.user as any)?.isMainCompany

  if (!isMainCompany) {
    redirect('/')
  }

  const companies = await getCompaniesWithLicenses()

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Gestion des Licences (Super-Admin)</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Supervisez les abonnements et générez des codes d'activation</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
        
        {/* Formulaire de génération */}
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--primary-dark)' }}>Générer un Code de Licence</h2>
          <LicenseGeneratorForm />
        </div>

        {/* Liste des entreprises */}
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.5rem' }}>Entreprises Enregistrées</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Entreprise</th>
                  <th>Type</th>
                  <th>Expiration</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {companies.map(comp => {
                  const isMain = comp.isMainCompany;
                  const isExpired = !isMain && comp.licenseValidUntil && new Date(comp.licenseValidUntil) < new Date();
                  const isValid = isMain || (comp.licenseValidUntil && !isExpired);

                  return (
                    <tr key={comp.id}>
                      <td style={{ fontWeight: 600 }}>{comp.name} {isMain && <span style={{ fontSize: '0.75rem', color: '#eab308', marginLeft: '0.5rem' }}>★</span>}</td>
                      <td>
                        <span className={`badge ${isMain ? 'badge-warning' : 'badge-info'}`}>
                          {isMain ? 'SUPER-ADMIN' : comp.licenseType}
                        </span>
                      </td>
                      <td>
                        {isMain ? 'À vie' : comp.licenseValidUntil ? new Date(comp.licenseValidUntil).toLocaleDateString('fr-FR') : '—'}
                      </td>
                      <td>
                        {isExpired ? (
                          <span className="badge" style={{ background: '#fef2f2', color: '#b91c1c' }}>Expiré</span>
                        ) : isValid ? (
                          <span className="badge badge-success">Actif</span>
                        ) : (
                          <span className="badge" style={{ background: '#f1f5f9', color: '#64748b' }}>Inconnu</span>
                        )}
                      </td>
                      <td>
                        <Link href={`/companies/${comp.id}`} className="btn btn-primary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.85rem' }}>
                          Gérer
                        </Link>
                      </td>
                    </tr>
                  )
                })}
                {companies.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>Aucune entreprise</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  )
}
