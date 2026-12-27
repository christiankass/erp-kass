"use client"

import { useRef, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import { Button, cardClasses, useCreateDialog } from "@/components/ui"
import { cn } from "@/lib/cn"

type Result = { ok: true; id?: string; message?: string } | { ok: false; error: string }

// Formulaire branché sur une action serveur qui renvoie { ok, error } : message, remise à zéro, redirection
export default function ActionForm({ action, success, redirectBase, children, submitLabel, className, bare = false }: {
  action: (formData: FormData) => Promise<Result>
  success: string
  redirectBase?: string
  submitLabel: string
  /** Classes ajoutées à la carte du formulaire */
  className?: string
  /** Sans l'apparence de carte */
  bare?: boolean
  children: ReactNode
}) {
  const router = useRouter()
  const ref = useRef<HTMLFormElement>(null)
  const [busy, setBusy] = useState(false)
  // Dans une fenêtre « Nouveau… » : elle ne se ferme qu'après un enregistrement réussi
  const dialog = useCreateDialog()

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setBusy(true)
    const result = await action(new FormData(e.currentTarget))
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    toast.success(result.message || success)
    dialog?.close()
    if (redirectBase && result.id) router.push(`${redirectBase}/${result.id}`)
    else { ref.current?.reset(); router.refresh() }
  }

  return (
    <form ref={ref} onSubmit={onSubmit} data-dialog-close={dialog ? "manual" : undefined} className={cn(!bare && cardClasses, className)}>
      {children}
      <Button type="submit" disabled={busy} className={cn("mt-4", dialog && "w-full")}>
        {busy ? "Enregistrement…" : submitLabel}
      </Button>
    </form>
  )
}
