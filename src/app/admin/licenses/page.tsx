import { getCompaniesWithLicenses } from "@/app/admin-actions"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Badge, ButtonLink, Card, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import LicenseGeneratorForm from "./LicenseGeneratorForm"

export default async function AdminLicensesPage() {
  const session = await getServerSession(authOptions)
  const isMainCompany = session?.user?.isMainCompany

  if (!isMainCompany) {
    redirect('/')
  }

  const companies = await getCompaniesWithLicenses()

  return (
    <div className="mx-auto max-w-[1200px]">
      <PageHeader title="Gestion des Licences (Super-Admin)" subtitle="Supervisez les abonnements et générez des codes d'activation" />

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
        {/* Formulaire de génération */}
        <Card>
          <h2 className="mb-6 text-[1.2rem] font-bold text-primary-dark">Générer un Code de Licence</h2>
          <LicenseGeneratorForm />
        </Card>

        {/* Liste des entreprises */}
        <Card className="min-w-0">
          <h2 className="mb-6 text-[1.2rem] font-bold">Entreprises Enregistrées</h2>
          <Table>
            <THead>
              <tr>
                <Th>Entreprise</Th>
                <Th>Type</Th>
                <Th>Expiration</Th>
                <Th>Statut</Th>
                <Th>Actions</Th>
              </tr>
            </THead>
            <TBody>
              {companies.map(comp => {
                const isMain = comp.isMainCompany;
                const isExpired = !isMain && comp.licenseValidUntil && new Date(comp.licenseValidUntil) < new Date();
                const isValid = isMain || (comp.licenseValidUntil && !isExpired);

                return (
                  <Tr key={comp.id}>
                    <Td className="font-semibold">
                      {comp.name} {isMain && <span className="ml-2 text-xs text-yellow-500">★</span>}
                    </Td>
                    <Td>
                      <Badge tone={isMain ? 'warning' : 'info'}>{isMain ? 'SUPER-ADMIN' : comp.licenseType}</Badge>
                    </Td>
                    <Td className="whitespace-nowrap">
                      {isMain ? 'À vie' : comp.licenseValidUntil ? new Date(comp.licenseValidUntil).toLocaleDateString('fr-FR') : '—'}
                    </Td>
                    <Td>
                      {isExpired ? (
                        <Badge tone="danger">Expiré</Badge>
                      ) : isValid ? (
                        <Badge tone="success">Actif</Badge>
                      ) : (
                        <Badge tone="neutral">Inconnu</Badge>
                      )}
                    </Td>
                    <Td>
                      <ButtonLink href={`/companies/${comp.id}`} size="sm">Gérer</ButtonLink>
                    </Td>
                  </Tr>
                )
              })}
              {companies.length === 0 && <EmptyRow colSpan={5}>Aucune entreprise</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </div>
    </div>
  )
}
