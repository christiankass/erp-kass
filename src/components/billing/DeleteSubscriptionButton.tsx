"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Trash2 } from "lucide-react"
import toast from "react-hot-toast"
import { deleteSubscription } from "@/app/billing-actions"
import { Alert, Button, ConfirmDialog } from "@/components/ui"

// Bouton « Supprimer » d'un abonnement client, avec confirmation
export default function DeleteSubscriptionButton({ subscriptionId, reference, customerName, invoiceCount, ongoing, redirectTo, compact = false }: {
  subscriptionId: string
  reference: string
  customerName: string
  /** Factures déjà générées par l'abonnement */
  invoiceCount: number
  /** Abonnement encore facturé (actif ou suspendu) */
  ongoing: boolean
  /** Page où revenir après la suppression (depuis la fiche de l'abonnement) */
  redirectTo?: string
  /** Bouton icône seule sur tablette et ordinateur (tableaux) */
  compact?: boolean
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const confirmDelete = async () => {
    setBusy(true)
    const result = await deleteSubscription(subscriptionId)
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    setOpen(false)
    toast.success(`Abonnement ${reference} supprimé`)
    if (redirectTo) router.push(redirectTo)
    router.refresh()
  }

  return (
    <>
      <Button variant="danger-soft" size={compact ? "sm" : "md"} onClick={() => setOpen(true)} title="Supprimer définitivement l'abonnement" aria-label="Supprimer">
        <Trash2 size={14} /> <span className={compact ? "md:hidden" : undefined}>Supprimer</span>
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        busy={busy}
        title={`Supprimer l'abonnement ${reference} ?`}
        confirmLabel={<><Trash2 size={16} /> Supprimer définitivement</>}
        cancelLabel="Ne pas supprimer"
        onConfirm={confirmDelete}
      >
        <p>
          L&apos;abonnement de <strong>{customerName}</strong> disparaîtra de la liste
          {ongoing ? " et ne sera plus facturé" : ""}. Cette suppression est définitive.
        </p>
        {invoiceCount > 0 ? (
          <Alert tone="warning">
            {invoiceCount > 1 ? `Les ${invoiceCount} factures déjà générées` : "La facture déjà générée"} par cet abonnement {invoiceCount > 1 ? "restent" : "reste"} dans
            vos factures, avec {invoiceCount > 1 ? "leurs" : "ses"} paiements. Ce qui reste à payer sur {invoiceCount > 1 ? "ces factures" : "cette facture"} reste dû.
          </Alert>
        ) : (
          <p className="text-muted">Aucune facture n&apos;a encore été générée par cet abonnement.</p>
        )}
      </ConfirmDialog>
    </>
  )
}
