"use client"

import { createContext, useCallback, useContext, useState, type FormEvent, type ReactNode } from "react"
import { Plus } from "lucide-react"
import { cn } from "@/lib/cn"
import { Button, type ButtonVariant } from "./Button"
import { Modal } from "./Modal"

const CreateDialogContext = createContext<{ close: () => void } | null>(null)

/** Pour un formulaire placé dans un CreateDialog : permet de fermer la fenêtre lui-même (après un succès). */
export function useCreateDialog() {
  return useContext(CreateDialogContext)
}

/**
 * Bouton « Nouveau… » qui ouvre le formulaire de création dans une fenêtre.
 * À placer dans les actions de PageHeader : la liste garde toute la largeur de la page.
 *
 * La fenêtre se ferme dès l'envoi du formulaire (il reste monté, caché, le temps que l'action serveur
 * se termine). Un formulaire marqué data-dialog-close="manual" (ActionForm) la ferme lui-même
 * avec useCreateDialog(), seulement si l'enregistrement réussit.
 */
export function CreateDialog({
  label,
  title,
  children,
  size = "md",
  variant = "primary",
  icon = true,
  className,
}: {
  /** Texte du bouton, ex. « Nouveau client » */
  label: ReactNode
  /** Titre de la fenêtre (par défaut, le texte du bouton) */
  title?: ReactNode
  children: ReactNode
  /** lg : formulaire long ou sur deux colonnes */
  size?: "md" | "lg"
  variant?: ButtonVariant
  icon?: boolean
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  const onSubmit = (e: FormEvent<HTMLDivElement>) => {
    const form = e.target as HTMLElement
    if (form.dataset?.dialogClose !== "manual") setOpen(false)
  }

  return (
    <CreateDialogContext.Provider value={{ close }}>
      <Button variant={variant} className={className} onClick={() => setOpen(true)}>
        {icon && <Plus size={18} aria-hidden="true" />}
        {label}
      </Button>
      <Modal open={open} onClose={close} title={title ?? label} keepMounted className={cn(size === "lg" && "sm:max-w-2xl")}>
        <div onSubmit={onSubmit}>{children}</div>
      </Modal>
    </CreateDialogContext.Provider>
  )
}
