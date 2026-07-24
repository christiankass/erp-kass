import { getCompanies } from "@/app/actions"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Building2, Users, Calendar, ShieldCheck, Key } from "lucide-react"

export default async function CompaniesPage() {
  const session = await getServerSession(authOptions)
  const isMainCompany = (session?.user as any)?.isMainCompany

  if (!isMainCompany) {
    redirect('/')
  }

  const companies = await getCompanies()

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 className="page-title">Administration Globale</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Vue Super-Admin : {companies.length} entreprise(s) enregistrée(s) sur la plateforme
          </p>
        </div>
        <div>
          <Link href="/companies/new" className="btn btn-primary">
            + Nouvelle Entreprise
          </Link>
        </div>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
        gap: '1.5rem' 
      }}>
        {companies.map(company => (
          <div key={company.id} className="card" style={{ display: 'flex', flexDirection: 'column', padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '0.25rem' }}>
                  {company.name}
                </h3>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                  ID: {company.id.substring(0, 8)}
                </div>
              </div>
              <span className="badge" style={{ background: '#f8fafc', border: '1px solid #cbd5e1' }}>
                {company.licenseType}
              </span>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                <Building2 size={16} style={{ color: 'var(--text-secondary)' }} />
                <span>{company.branches?.length || 0} agence(s)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                <Users size={16} style={{ color: 'var(--text-secondary)' }} />
                <span>{(company as any)._count?.users || 0} utilisateur(s)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                <Calendar size={16} style={{ color: 'var(--text-secondary)' }} />
                <span>Inscrit le {new Date((company as any).createdAt).toLocaleDateString('fr-FR')}</span>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: company.licenseValidUntil && new Date(company.licenseValidUntil) < new Date() ? '#ef4444' : 'var(--text-primary)' }}>
                {company.licenseValidUntil ? <ShieldCheck size={16} style={{ color: new Date(company.licenseValidUntil) < new Date() ? '#ef4444' : 'var(--text-secondary)' }} /> : <Key size={16} style={{ color: 'var(--text-secondary)' }} />}
                <span>
                  {company.licenseValidUntil 
                    ? `Expire le ${new Date(company.licenseValidUntil).toLocaleDateString('fr-FR')}` 
                    : 'Licence à vie'}
                </span>
              </div>
            </div>

            <Link href={`/companies/${company.id}`} className="btn btn-primary" style={{ width: '100%' }}>
              Gérer l'entreprise
            </Link>
          </div>
        ))}
      </div>

      {companies.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          Aucune entreprise inscrite.
        </div>
      )}
    </div>
  )
}
