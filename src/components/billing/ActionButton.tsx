"use client"

import { useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui"

type Result = { ok: true; id?: string; message?: string } | { ok: false; error: string }

// Bouton qui déclenche une action serveur (avec confirmation facultative)
export default function ActionButton({ action, success, confirmText, children, variant = "outline", size, className, title }: {
  action: () => Promise<Result>
  success: string
  confirmText?: string
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  /** Libellé accessible et infobulle (utile quand le texte du bouton est masqué) */
  title?: string
  children: ReactNode
}) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  const onClick = async () => {
    if (confirmText && !confirm(confirmText)) return
    setBusy(true)
    const result = await action()
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    toast.success(result.message || success)
    router.refresh()
  }

  return <Button variant={variant} size={size} className={className} title={title} aria-label={title} disabled={busy} onClick={onClick}>{children}</Button>
}
