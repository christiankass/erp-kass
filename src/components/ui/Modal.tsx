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
          // Colonne : titre fixe en haut, contenu qui défile, boutons du formulaire collés en bas.
          // overflow-hidden ne cache rien : seul le contenu défile, et il garde ses coins arrondis.
          "flex max-h-[92dvh] w-full animate-slide-up flex-col overflow-hidden rounded-t-card border border-line bg-surface text-left font-normal text-ink shadow-popover sm:max-w-[500px] sm:rounded-card",
          className,
        )}
      >
        <div className="flex shrink-0 items-center justify-between gap-4 px-5 pt-5 pb-4 sm:px-6 sm:pt-6">
          <h2 id={titleId} className="min-w-0 text-lg font-semibold tracking-tight wrap-break-word">{title}</h2>
          <IconButton label="Fermer" size="sm" onClick={onClose}>
            <X size={20} />
          </IconButton>
        </div>
        <div className={cn(
          "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6",
          // Boutons de fin de formulaire (FormActions) : toujours visibles, sur un bandeau blanc en bas de la fenêtre
          "[&_[data-slot=form-actions]]:sticky [&_[data-slot=form-actions]]:-bottom-5 [&_[data-slot=form-actions]]:z-10 [&_[data-slot=form-actions]]:-mx-5 [&_[data-slot=form-actions]]:mt-6 [&_[data-slot=form-actions]]:border-t [&_[data-slot=form-actions]]:border-line [&_[data-slot=form-actions]]:bg-surface [&_[data-slot=form-actions]]:px-5 [&_[data-slot=form-actions]]:pt-4 [&_[data-slot=form-actions]]:pb-[max(1.25rem,env(safe-area-inset-bottom))] [&_[data-slot=form-actions]]:-mb-[max(1.25rem,env(safe-area-inset-bottom))]",
          "sm:[&_[data-slot=form-actions]]:-bottom-6 sm:[&_[data-slot=form-actions]]:-mx-6 sm:[&_[data-slot=form-actions]]:px-6 sm:[&_[data-slot=form-actions]]:pb-6 sm:[&_[data-slot=form-actions]]:-mb-6",
        )}>
          {children}
        </div>
      </div>
    </div>
  )
}
