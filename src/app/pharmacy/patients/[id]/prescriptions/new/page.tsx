import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { createPrescription } from "@/app/pharmacy-actions"

export default async function NewPrescriptionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: customerId } = await params
  const session = await getServerSession(authOptions)
  const companyId = session?.user?.companyId

  const customer = await prisma.customer.findUnique({
    where: { id: customerId, companyId }
  })

  if (!customer) {
    redirect('/pharmacy/patients')
  }

  // Wrapping action to inject customerId
  const handleUpload = async (formData: FormData) => {
    "use server"
    formData.append('customerId', customerId);
    await createPrescription(formData)
    redirect(`/pharmacy/patients`)
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <Link href={`/pharmacy/patients`} style={{ color: 'var(--primary-color)', textDecoration: 'none', marginBottom: '0.5rem', display: 'inline-block', fontSize: '0.875rem', fontWeight: 600 }}>
            ← Retour aux Dossiers Patients
          </Link>
          <h1 className="page-title">Nouvelle Ordonnance</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Pour {customer.name}</p>
        </div>
      </div>

      <div className="card">
        <form action={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="form-group">
            <label className="form-label">Nom du médecin prescripteur</label>
            <input type="text" name="doctorName" className="form-input" placeholder="Dr. Dupont" />
          </div>

          <div className="form-group">
            <label className="form-label">Notes médicales ou commentaires</label>
            <textarea name="notes" className="form-input" rows={3} placeholder="Posologie spécifique, allergies à vérifier..."></textarea>
          </div>

          <div className="form-group">
            <label className="form-label">Fichier de l&apos;ordonnance (PDF ou Photo) *</label>
            <input type="file" name="file" className="form-input" accept="image/*,.pdf" style={{ padding: '0.5rem' }} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <Link href={`/pharmacy/patients`} className="btn">Annuler</Link>
            <button type="submit" className="btn btn-primary">Enregistrer l&apos;ordonnance</button>
          </div>

        </form>
      </div>
    </div>
  )
}
