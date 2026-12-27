"use client"

import { usePathname } from "next/navigation"
import { AlertTriangle } from "lucide-react"
import SubscriptionForm from "@/app/subscription/SubscriptionForm"
import SignOutButton from "@/components/SignOutButton"
import { Card } from "@/components/ui"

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
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <Card className="w-full max-w-[500px] px-6 py-10 sm:px-8 sm:py-12">
          <div className="mb-6 flex justify-center text-red-700">
            <AlertTriangle size={48} />
          </div>
          <h1 className="mb-2 text-center text-[1.8rem] font-semibold tracking-tight">
            Abonnement Expiré
          </h1>
          <p className="mb-8 text-center text-muted">
            Votre accès au système a été suspendu le {validUntil || 'récemment'}. Veuillez saisir un nouveau code de licence pour réactiver vos modules.
          </p>
          <SubscriptionForm />

          <div className="mt-8 border-t border-line pt-4 text-center">
            <p className="mb-2 text-[0.85rem] text-muted">
              Vous souhaitez vous connecter à une autre entreprise ?
            </p>
            <SignOutButton />
          </div>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}
