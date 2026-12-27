"use client"

import { useState, type FormEvent, type ReactNode } from "react"
import { Modal } from "./Modal"
import { Button, type ButtonVariant } from "./Button"
import { Label, Textarea } from "./Form"

/**
 * Fenêtre de confirmation d'une action sensible (suppression, annulation…).
 * Avec `reasonLabel`, un motif d'au moins 3 caractères est demandé et transmis à `onConfirm`.
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  children,
  confirmLabel,
  cancelLabel = "Retour",
  variant = "danger",
  busy = false,
  reasonLabel,
  reasonPlaceholder,
}: {
  open: boolean
  onClose: () => void
  onConfirm: (reason: string) => void
  title: ReactNode
  children: ReactNode
  confirmLabel: ReactNode
  cancelLabel?: ReactNode
  variant?: ButtonVariant
  busy?: boolean
  reasonLabel?: ReactNode
  reasonPlaceholder?: string
}) {
  const [reason, setReason] = useState("")
  const needsReason = Boolean(reasonLabel)
  const valid = !needsReason || reason.trim().length >= 3

  const close = () => {
    if (busy) return
    setReason("")
    onClose()
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (valid && !busy) onConfirm(reason.trim())
  }

  return (
    <Modal open={open} onClose={close} title={title}>
      <form onSubmit={submit}>
        <div className="space-y-3 text-sm leading-relaxed text-slate-700">{children}</div>
        {needsReason && (
          <div className="mt-5">
            <Label htmlFor="confirm-reason">{reasonLabel}</Label>
            <Textarea id="confirm-reason" rows={2} value={reason} required minLength={3} maxLength={500}
              onChange={e => setReason(e.target.value)} placeholder={reasonPlaceholder} autoFocus />
          </div>
        )}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={close} disabled={busy}>{cancelLabel}</Button>
          <Button type="submit" variant={variant} disabled={busy || !valid}>{busy ? "Patientez…" : confirmLabel}</Button>
        </div>
      </form>
    </Modal>
  )
}
