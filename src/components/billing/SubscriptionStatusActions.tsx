import { Ban, Pause, Play } from "lucide-react"
import { cancelSubscription, pauseSubscription, resumeSubscription } from "@/app/billing-actions"
import ActionButton from "@/components/billing/ActionButton"

// Suspendre / Reprendre / Résilier selon le statut (liste et fiche d'un abonnement).
// Un abonnement terminé ou résilié n'a plus d'action de statut : seulement la suppression.
// compact : dans un tableau, icône seule entre 1024 et 1536 px (libellé en infobulle).
export default function SubscriptionStatusActions({ id, status, compact = false }: { id: string; status: string; compact?: boolean }) {
  const size = compact ? "sm" : undefined
  const label = (text: string) => <span className={compact ? "lg:max-2xl:hidden" : undefined}>{text}</span>
  return (
    <>
      {status === "ACTIVE" && (
        <ActionButton action={pauseSubscription.bind(null, id)} success="Abonnement suspendu" size={size} title="Suspendre l'abonnement"
          confirmText="Aucune facture ne sera générée pendant la suspension." confirmLabel="Suspendre">
          <Pause size={14} /> {label("Suspendre")}
        </ActionButton>
      )}
      {status === "PAUSED" && (
        <ActionButton action={resumeSubscription.bind(null, id)} success="Abonnement repris" variant="primary" size={size} title="Reprendre l'abonnement"
          confirmText="Les périodes passées pendant la suspension ne seront pas facturées." confirmLabel="Reprendre">
          <Play size={14} /> {label("Reprendre")}
        </ActionButton>
      )}
      {(status === "ACTIVE" || status === "PAUSED") && (
        <ActionButton action={cancelSubscription.bind(null, id)} success="Abonnement résilié" variant="danger-soft" size={size} title="Résilier l'abonnement"
          confirmText="Plus aucune facture ne sera générée. Les factures déjà émises restent dues." confirmLabel="Résilier" confirmVariant="danger">
          <Ban size={14} /> {label("Résilier")}
        </ActionButton>
      )}
    </>
  )
}
