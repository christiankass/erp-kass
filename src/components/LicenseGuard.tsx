"use client"

import { usePathname } from "next/navigation"
import { AlertTriangle } from "lucide-react"
import SubscriptionForm from "@/app/subscription/SubscriptionForm"
import SignOutButton from "@/components/SignOutButton"

export default function LicenseGuard({
  isExpired,
  validUntil,
  children
}: {
  isExpired: boolean
  validUntil: string | null
  children: React.ReactNode
}) {
  const pathname = usePathname()

  if (pathname?.startsWith('/admin') || pathname?.startsWith('/api')) {
    return <>{children}</>
  }

  if (isExpired) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f8fafc' }}>
        <div className="card" style={{ maxWidth: '500px', width: '100%', padding: '3rem 2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem', color: '#b91c1c' }}>
            <AlertTriangle size={48} />
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.5rem', textAlign: 'center' }}>
            Abonnement Expiré
          </h1>
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '2rem' }}>
            Votre accès au système a été suspendu le {validUntil || 'récemment'}. Veuillez saisir un nouveau code de licence pour réactiver vos modules.
          </p>
          <SubscriptionForm />
          
          <div style={{ marginTop: '2rem', textAlign: 'center', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '0.5rem' }}>
              Vous souhaitez vous connecter à une autre entreprise ?
            </p>
            <SignOutButton />
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
