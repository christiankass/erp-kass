import { getSessionCompanyId } from "@/app/actions"
import { prisma } from "@/lib/db"
import SubscriptionForm from "./SubscriptionForm"
import { Lock, AlertTriangle } from "lucide-react"

export default async function SubscriptionPage() {
  const companyId = await getSessionCompanyId()
  let isExpired = false
  let validUntil = null

  if (companyId) {
    const company = await prisma.company.findUnique({ where: { id: companyId } })
    if (company && company.licenseValidUntil) {
      isExpired = new Date(company.licenseValidUntil) < new Date()
      validUntil = new Date(company.licenseValidUntil).toLocaleDateString('fr-FR')
    } else {
      isExpired = true // Pas de licence = expiré par défaut
    }
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f8fafc', padding: '1rem' }}>
      <div className="card" style={{ maxWidth: '500px', width: '100%', padding: '3rem 2rem' }}>
        
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem', color: isExpired ? '#b91c1c' : '#0f172a' }}>
          {isExpired ? <AlertTriangle size={48} /> : <Lock size={48} />}
        </div>
        
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.5rem', textAlign: 'center' }}>
          {isExpired ? "Abonnement Expiré" : "Activer une Licence"}
        </h1>
        
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '2rem' }}>
          {isExpired 
            ? `Votre accès au système a été suspendu le ${validUntil || 'récemment'}. Veuillez saisir un nouveau code pour réactiver vos modules.`
            : "Saisissez votre code de licence pour prolonger votre abonnement ou débloquer de nouveaux modules."
          }
        </p>

        <SubscriptionForm />

        <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.85rem', color: '#94a3b8' }}>
          Besoin d&apos;aide ? Contactez votre administrateur système.
        </div>
      </div>
    </div>
  )
}
