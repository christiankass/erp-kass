import { getCompanies } from "@/app/actions"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Badge, ButtonLink, Card, EmptyState, PageHeader } from "@/components/ui"
import { cn } from "@/lib/cn"
import { Building2, Users, Calendar, ShieldCheck, Key } from "lucide-react"

export default async function CompaniesPage() {
  const session = await getServerSession(authOptions)
  const isMainCompany = session?.user?.isMainCompany

  if (!isMainCompany) {
    redirect('/')
  }

  const companies = await getCompanies()

  const now = new Date()

  return (
    <div>
      <PageHeader
        title="Administration Globale"
        subtitle={`Vue Super-Admin : ${companies.length} entreprise(s) enregistrée(s) sur la plateforme`}
        actions={<ButtonLink href="/companies/new">+ Nouvelle Entreprise</ButtonLink>}
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {companies.map(company => {
          const expired = !!company.licenseValidUntil && new Date(company.licenseValidUntil) < now
          return (
            <Card key={company.id} className="flex flex-col p-6 md:p-6">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="mb-1 text-[1.2rem] font-bold text-primary-dark">{company.name}</h3>
                  <div className="font-mono text-xs text-muted">ID: {company.id.substring(0, 8)}</div>
                </div>
                <Badge tone="neutral" className="border border-slate-300 bg-slate-50">{company.licenseType}</Badge>
              </div>

              <ul className="mb-6 flex flex-1 flex-col gap-3 text-[0.9rem] text-ink">
                <li className="flex items-center gap-2">
                  <Building2 size={16} className="text-muted" />
                  {company.branches?.length || 0} agence(s)
                </li>
                <li className="flex items-center gap-2">
                  <Users size={16} className="text-muted" />
                  {company._count?.users || 0} utilisateur(s)
                </li>
                <li className="flex items-center gap-2">
                  <Calendar size={16} className="text-muted" />
                  Inscrit le {new Date(company.createdAt).toLocaleDateString('fr-FR')}
                </li>
                <li className={cn("flex items-center gap-2", expired && "text-red-500")}>
                  {company.licenseValidUntil
                    ? <ShieldCheck size={16} className={expired ? "text-red-500" : "text-muted"} />
                    : <Key size={16} className="text-muted" />}
                  {company.licenseValidUntil
                    ? `Expire le ${new Date(company.licenseValidUntil).toLocaleDateString('fr-FR')}`
                    : 'Licence à vie'}
                </li>
              </ul>

              <ButtonLink href={`/companies/${company.id}`} className="w-full">
                Gérer l&apos;entreprise
              </ButtonLink>
            </Card>
          )
        })}
      </div>

      {companies.length === 0 && (
        <Card><EmptyState title="Aucune entreprise inscrite." /></Card>
      )}
    </div>
  )
}
