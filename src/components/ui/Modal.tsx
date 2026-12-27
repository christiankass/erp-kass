"use client"

import { useEffect, useId, type ReactNode } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/cn"
import { IconButton } from "./IconButton"

/** Fenêtre modale : fond assombri, fermeture par la croix, Échap ou clic à l'extérieur. */
export function Modal({
  open,
  onClose,
  title,
  children,
  className,
  keepMounted = false,
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  children: ReactNode
  className?: string
  /** Garde le contenu monté (caché) une fois fermé : un formulaire envoyé peut finir son action */
  keepMounted?: boolean
}) {
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open && !keepMounted) return null

  return (
    <div hidden={!open} className={cn("fixed inset-0 z-[1000] flex animate-fade-in items-end justify-center bg-slate-950/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4", !open && "hidden")} onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={e => e.stopPropagation()}
        className={cn(
          "max-h-[92dvh] w-full animate-slide-up overflow-y-auto rounded-t-card border border-line bg-surface p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-left font-normal text-ink shadow-popover sm:max-w-[500px] sm:rounded-card sm:p-6",
          className,
        )}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-lg font-semibold tracking-tight">{title}</h2>
          <IconButton label="Fermer" size="sm" onClick={onClose}>
            <X size={20} />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  )
}
