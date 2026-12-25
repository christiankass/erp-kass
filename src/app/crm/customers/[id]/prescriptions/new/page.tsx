import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { uploadPrescription } from "@/app/sales-actions"
import { Button, ButtonLink, Card, Field, Input, PageHeader, Textarea } from "@/components/ui"

export default async function NewPrescriptionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: customerId } = await params
  const session = await getServerSession(authOptions)
  const companyId = session?.user?.companyId

  const customer = await prisma.customer.findUnique({
    where: { id: customerId, companyId }
  })

  if (!customer) {
    redirect('/crm/customers')
  }

  // Wrapping action to inject customerId
  const handleUpload = async (formData: FormData) => {
    "use server"
    await uploadPrescription(customerId, formData)
    redirect(`/crm/customers/${customerId}`)
  }

  return (
    <div className="mx-auto max-w-[600px]">
      <PageHeader
        back={{ href: `/crm/customers/${customerId}`, label: "Retour au Dossier Patient" }}
        title="Nouvelle Ordonnance"
        subtitle={`Pour ${customer.name}`}
      />

      <Card>
        <form action={handleUpload} className="flex flex-col gap-1">
          <Field label="Nom du médecin prescripteur" htmlFor="doctorName">
            <Input id="doctorName" type="text" name="doctorName" placeholder="Dr. Dupont" />
          </Field>

          <Field label="Notes médicales ou commentaires" htmlFor="notes">
            <Textarea id="notes" name="notes" rows={3} placeholder="Posologie spécifique, allergies à vérifier..." />
          </Field>

          <Field label="Fichier de l'ordonnance (PDF ou Photo) *" htmlFor="file">
            <Input id="file" type="file" name="file" accept="image/*,.pdf" required className="p-2 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-primary-light file:px-3 file:py-1.5 file:font-semibold file:text-primary-dark" />
          </Field>

          <div className="mt-4 flex flex-wrap justify-end gap-3">
            <ButtonLink href={`/crm/customers/${customerId}`} variant="outline">Annuler</ButtonLink>
            <Button type="submit">Enregistrer l&apos;ordonnance</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
