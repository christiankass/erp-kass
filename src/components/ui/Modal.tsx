"use client"

import { useEffect, useId, type ReactNode } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/cn"

/** Fenêtre modale : fond assombri, fermeture par la croix, Échap ou clic à l'extérieur. */
export function Modal({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  children: ReactNode
  className?: string
}) {
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[1000] flex animate-fade-in items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={e => e.stopPropagation()}
        className={cn(
          "max-h-[92dvh] w-full overflow-y-auto rounded-t-card bg-surface p-6 text-left font-normal text-ink shadow-[0_10px_25px_rgb(0_0_0/0.2)] sm:max-w-[500px] sm:rounded-card sm:p-8",
          className,
        )}
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-xl font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Fermer" className="cursor-pointer rounded-md p-1 text-muted hover:bg-slate-100 hover:text-ink">
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
