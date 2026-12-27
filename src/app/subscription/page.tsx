import { getSessionCompanyId } from "@/app/actions"
import { prisma } from "@/lib/db"
import SubscriptionForm from "./SubscriptionForm"
import { Lock, AlertTriangle } from "lucide-react"
import { Card } from "@/components/ui"
import { cn } from "@/lib/cn"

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
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-[500px] px-6 py-10 md:px-8 md:py-12">
        <div className={cn("mb-6 flex justify-center", isExpired ? "text-red-700" : "text-ink")}>
          {isExpired ? <AlertTriangle size={48} /> : <Lock size={48} />}
        </div>

        <h1 className="mb-2 text-center text-2xl font-semibold tracking-tight md:text-[1.8rem]">
          {isExpired ? "Abonnement Expiré" : "Activer une Licence"}
        </h1>

        <p className="mb-8 text-center text-muted">
          {isExpired
            ? `Votre accès au système a été suspendu le ${validUntil || 'récemment'}. Veuillez saisir un nouveau code pour réactiver vos modules.`
            : "Saisissez votre code de licence pour prolonger votre abonnement ou débloquer de nouveaux modules."
          }
        </p>

        <SubscriptionForm />

        <p className="mt-8 text-center text-[0.85rem] text-slate-400">
          Besoin d&apos;aide ? Contactez votre administrateur système.
        </p>
      </Card>
    </div>
  )
}
