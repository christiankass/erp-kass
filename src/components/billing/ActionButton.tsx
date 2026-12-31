"use client"

import { useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import { Button, ConfirmDialog, type ButtonSize, type ButtonVariant } from "@/components/ui"

type Result = { ok: true; id?: string; message?: string } | { ok: false; error: string }

// Bouton qui déclenche une action serveur, avec confirmation facultative dans une fenêtre de l'application
export default function ActionButton({ action, success, redirectTo, confirmText, confirmTitle, confirmLabel, confirmVariant = "primary", children, variant = "outline", size, className, title }: {
  action: () => Promise<Result>
  success: string
  /** Page ouverte après succès ; « {id} » est remplacé par l'id renvoyé par l'action */
  redirectTo?: string
  /** Texte de la fenêtre de confirmation ; sans lui, l'action part directement */
  confirmText?: ReactNode
  confirmTitle?: ReactNode
  confirmLabel?: ReactNode
  confirmVariant?: ButtonVariant
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  /** Libellé accessible et infobulle (utile quand le texte du bouton est masqué) */
  title?: string
  children: ReactNode
}) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(false)

  const run = async () => {
    setBusy(true)
    const result = await action()
    setBusy(false)
    setAsking(false)
    if (!result.ok) return toast.error(result.error)
    toast.success(result.message || success)
    if (redirectTo && result.id) router.push(redirectTo.replace("{id}", result.id))
    router.refresh()
  }

  return (
    <>
      <Button variant={variant} size={size} className={className} title={title} aria-label={title} disabled={busy}
        onClick={() => (confirmText ? setAsking(true) : run())}>
        {children}
      </Button>
      {confirmText && (
        <ConfirmDialog open={asking} onClose={() => setAsking(false)} onConfirm={run} busy={busy}
          title={confirmTitle ?? title ?? "Confirmer"} confirmLabel={confirmLabel ?? "Confirmer"} variant={confirmVariant}>
          <p>{confirmText}</p>
        </ConfirmDialog>
      )}
    </>
  )
}
