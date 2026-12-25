"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { deleteCancelledInvoice } from '@/app/finance-actions'
import { Alert, Button, ConfirmDialog } from '@/components/ui'

// Bouton « Supprimer » d'une facture annulée, avec confirmation
export default function DeleteCancelledInvoiceButton({ invoiceId, invoiceReference, basePath }: { invoiceId: string; invoiceReference: string; basePath: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const confirmDelete = async () => {
    setBusy(true)
    const result = await deleteCancelledInvoice(invoiceId)
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    setOpen(false)
    toast.success(`Facture ${invoiceReference} supprimée`)
    router.push(basePath)
    router.refresh()
  }

  return (
    <>
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}>
        <Trash2 size={14} /> Supprimer la facture
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        busy={busy}
        title={`Supprimer la facture ${invoiceReference} ?`}
        confirmLabel={<><Trash2 size={16} /> Supprimer définitivement</>}
        cancelLabel="Ne pas supprimer"
        onConfirm={confirmDelete}
      >
        <p>La facture et l&apos;historique de ses paiements annulés disparaîtront de toutes les listes. Cette suppression est définitive.</p>
        <Alert tone="warning">
          Le numéro <strong>{invoiceReference}</strong> ne sera pas réutilisé : il manquera dans la suite de vos numéros de facture.
        </Alert>
        <p className="text-muted">Les écritures du journal (la vente et son annulation) restent en comptabilité, car elles s&apos;annulent l&apos;une l&apos;autre.</p>
      </ConfirmDialog>
    </>
  )
}
