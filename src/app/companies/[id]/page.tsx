import { getCompanyDetails } from "@/app/admin-actions"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import CompanyManager from "./CompanyManager"
import CompanyUsers from "./CompanyUsers"

export default async function CompanyDetailsPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const company = await getCompanyDetails(params.id)

  if (!company) {
    notFound()
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <Link href="/companies" className="btn" style={{ marginBottom: '1.5rem', display: 'inline-flex', background: '#f1f5f9', color: '#475569' }}>
        <ArrowLeft size={18} style={{ marginRight: '0.5rem' }} />
        Retour aux Abonnements
      </Link>
      
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">{company.name}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Fiche d&apos;administration SaaS (Super-Admin)</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <span className="badge badge-info">{company.branches.length} agences</span>
          <span className="badge badge-success">{company.users.length} utilisateurs</span>
          {company.isMainCompany && <span className="badge badge-warning">Super-Admin</span>}
        </div>
      </div>

      <CompanyUsers company={company} />

      <CompanyManager company={company} />

    </div>
  )
}
