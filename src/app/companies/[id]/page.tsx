import { getCompanyDetails } from "@/app/admin-actions"
import { notFound } from "next/navigation"
import { Badge, PageHeader } from "@/components/ui"
import CompanyManager from "./CompanyManager"
import CompanyUsers from "./CompanyUsers"

export default async function CompanyDetailsPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const company = await getCompanyDetails(params.id)

  if (!company) {
    notFound()
  }

  return (
    <div className="mx-auto max-w-[1200px]">
      <PageHeader
        back={{ href: "/companies", label: "Retour aux Abonnements" }}
        title={company.name}
        subtitle="Fiche d'administration SaaS (Super-Admin)"
        actions={<>
          <Badge tone="info">{company.branches.length} agences</Badge>
          <Badge tone="success">{company.users.length} utilisateurs</Badge>
          {company.isMainCompany && <Badge tone="warning">Super-Admin</Badge>}
        </>}
      />

      <CompanyUsers company={company} />

      <CompanyManager company={company} />
    </div>
  )
}
