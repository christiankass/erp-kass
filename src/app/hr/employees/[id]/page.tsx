import { prisma } from "@/lib/db"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { notFound, redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import Link from "next/link"

export default async function EditEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const session = await getServerSession(authOptions)
  const companyId = (session?.user as any)?.companyId as string | undefined

  if (!companyId) return notFound()

  const employee = await prisma.employee.findFirst({
    where: { id: resolvedParams.id, companyId }
  })

  if (!employee) return notFound()

  async function updateEmployee(formData: FormData) {
    "use server"
    const session = await getServerSession(authOptions)
    const companyId = (session?.user as any)?.companyId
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

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <Link href="/hr/employees" style={{ color: 'var(--text-secondary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
              Retour
            </Link>
          </div>
          <h1 className="page-title">Modifier l'employé</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Mise à jour des informations de {employee.firstName} {employee.lastName}</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: '600px' }}>
        <form action={updateEmployee} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="form-label">Prénom *</label>
              <input type="text" name="firstName" className="form-input" defaultValue={employee.firstName} required />
            </div>
            <div>
              <label className="form-label">Nom *</label>
              <input type="text" name="lastName" className="form-input" defaultValue={employee.lastName} required />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label className="form-label">Email professionnel</label>
              <input type="email" name="email" className="form-input" defaultValue={employee.email || ''} />
            </div>
            <div>
              <label className="form-label">Poste / Fonction</label>
              <input type="text" name="position" className="form-input" defaultValue={employee.position || ''} />
            </div>
          </div>

          <div style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: '#0f172a' }}>Contact & Personnels</h3>
            <div>
              <label className="form-label">Contact d'urgence (Nom et Numéro)</label>
              <input type="text" name="emergencyContact" className="form-input" defaultValue={employee.emergencyContact || ''} placeholder="Ex: Jean Martin - 06 12 34 56 78" />
            </div>
          </div>

          <div style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: '#0f172a' }}>Contrat & Paie</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label className="form-label">Type de contrat</label>
                <select name="contractType" className="form-select" defaultValue={employee.contractType}>
                  <option value="CDI">CDI</option>
                  <option value="CDD">CDD</option>
                  <option value="STAGE">Stage</option>
                  <option value="INTERIM">Intérim</option>
                  <option value="FREELANCE">Freelance</option>
                </select>
              </div>
              <div>
                <label className="form-label">Date d'embauche</label>
                <input type="date" name="hireDate" className="form-input" defaultValue={employee.hireDate.toISOString().split('T')[0]} />
              </div>
            </div>
            <div>
              <label className="form-label">Salaire de Base Brut Mensuel</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="number" name="baseSalary" className="form-input" defaultValue={employee.baseSalary} min="0" step="100" style={{ flex: 1 }} />
                <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>€</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                Ce montant sera utilisé par défaut lors de la génération des fiches de paie.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <Link href="/hr/employees" className="btn">Annuler</Link>
            <button type="submit" className="btn btn-primary">Enregistrer les modifications</button>
          </div>
        </form>
      </div>
    </div>
  )
}
