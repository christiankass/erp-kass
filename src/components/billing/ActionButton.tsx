"use client"

import { useState, type CSSProperties, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"

type Result = { ok: true; id?: string; message?: string } | { ok: false; error: string }

// Bouton qui déclenche une action serveur (avec confirmation facultative)
export default function ActionButton({ action, success, confirmText, children, className = "btn", style }: {
  action: () => Promise<Result>
  success: string
  confirmText?: string
  className?: string
  style?: CSSProperties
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

  return <button type="button" className={className} style={style} disabled={busy} onClick={onClick}>{children}</button>
}
