import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { notFound, redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { Button, ButtonLink, Card, Field, FieldGrid, Input, PageHeader, Select } from "@/components/ui"
import { getCompanyCurrency } from "@/lib/company-currency"

export default async function EditEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  const currency = await getCompanyCurrency()
  const resolvedParams = await params;
  const session = await getServerSession(authOptions)
  const companyId = session?.user?.companyId as string | undefined

  if (!companyId) return notFound()

  const employee = await prisma.employee.findFirst({
    where: { id: resolvedParams.id, companyId }
  })

  if (!employee) return notFound()

  async function updateEmployee(formData: FormData) {
    "use server"
    const session = await getServerSession(authOptions)
    const companyId = session?.user?.companyId
    if (!companyId) return

    const firstName = formData.get('firstName') as string
    const lastName = formData.get('lastName') as string
    const email = formData.get('email') as string
    const position = formData.get('position') as string
    const contractType = formData.get('contractType') as string
    const baseSalary = parseFloat(formData.get('baseSalary') as string) || 0
    const hireDateStr = formData.get('hireDate') as string
    const hireDate = hireDateStr ? new Date(hireDateStr) : employee?.hireDate
    const emergencyContact = formData.get('emergencyContact') as string

    await prisma.employee.update({
      where: { id: resolvedParams.id },
      data: { firstName, lastName, email, position, contractType, baseSalary, hireDate, emergencyContact }
    })
    
    revalidatePath('/hr/employees')
    redirect('/hr/employees')
  }

  const section = "mb-5 rounded-control border border-line bg-slate-50 p-4 sm:p-6"

  return (
    <div>
      <PageHeader
        back={{ href: "/hr/employees", label: "Retour" }}
        title="Modifier l'employé"
        subtitle={`Mise à jour des informations de ${employee.firstName} ${employee.lastName}`}
      />

      <Card className="max-w-[600px]">
        <form action={updateEmployee}>
          <FieldGrid>
            <Field label="Prénom *" htmlFor="ed-first">
              <Input id="ed-first" type="text" name="firstName" defaultValue={employee.firstName} required />
            </Field>
            <Field label="Nom *" htmlFor="ed-last">
              <Input id="ed-last" type="text" name="lastName" defaultValue={employee.lastName} required />
            </Field>
            <Field label="Email professionnel" htmlFor="ed-email">
              <Input id="ed-email" type="email" name="email" defaultValue={employee.email || ''} />
            </Field>
            <Field label="Poste / Fonction" htmlFor="ed-position">
              <Input id="ed-position" type="text" name="position" defaultValue={employee.position || ''} />
            </Field>
          </FieldGrid>

          <div className={section}>
            <h3 className="mb-4 text-base font-semibold text-ink">Contact & Personnels</h3>
            <Field label="Contact d'urgence (Nom et Numéro)" htmlFor="ed-emergency" className="mb-0">
              <Input id="ed-emergency" type="text" name="emergencyContact" defaultValue={employee.emergencyContact || ''} placeholder="Ex: Jean Martin - 06 12 34 56 78" />
            </Field>
          </div>

          <div className={section}>
            <h3 className="mb-4 text-base font-semibold text-ink">Contrat & Paie</h3>
            <FieldGrid>
              <Field label="Type de contrat" htmlFor="ed-contract">
                <Select id="ed-contract" name="contractType" defaultValue={employee.contractType}>
                  <option value="CDI">CDI</option>
                  <option value="CDD">CDD</option>
                  <option value="STAGE">Stage</option>
                  <option value="INTERIM">Intérim</option>
                  <option value="FREELANCE">Freelance</option>
                </Select>
              </Field>
              <Field label="Date d'embauche" htmlFor="ed-hire">
                <Input id="ed-hire" type="date" name="hireDate" defaultValue={employee.hireDate.toISOString().split('T')[0]} />
              </Field>
            </FieldGrid>
            <Field label="Salaire de Base Brut Mensuel" htmlFor="ed-salary" hint="Ce montant sera utilisé par défaut lors de la génération des fiches de paie." className="mb-0">
              <div className="flex items-center gap-2">
                <Input id="ed-salary" type="number" name="baseSalary" defaultValue={employee.baseSalary} min="0" step="100" className="flex-1" />
                <span className="font-semibold text-muted">{currency}</span>
              </div>
            </Field>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <ButtonLink href="/hr/employees" variant="outline">Annuler</ButtonLink>
            <Button type="submit">Enregistrer les modifications</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
