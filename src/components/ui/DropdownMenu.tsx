"use client"

import Link from "next/link"
import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react"
import { cn } from "@/lib/cn"

const CloseContext = createContext<() => void>(() => {})

/**
 * Menu déroulant : un déclencheur et une liste d'actions.
 * Se ferme au clic à l'extérieur, avec Échap, ou après le choix d'une action.
 * `trigger` reçoit l'état ouvert pour adapter son apparence (flèche qui tourne…).
 */
export function DropdownMenu({
  trigger,
  triggerClassName,
  triggerLabel,
  align = "end",
  className,
  children,
}: {
  trigger: ReactNode | ((open: boolean) => ReactNode)
  triggerClassName?: string
  /** Nom accessible du déclencheur quand il ne contient pas de texte */
  triggerLabel?: string
  align?: "start" | "end"
  className?: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className={cn("cursor-pointer transition-colors duration-200", triggerClassName)}
        onClick={() => setOpen(o => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={triggerLabel}
      >
        {typeof trigger === "function" ? trigger(open) : trigger}
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          className={cn(
            "absolute top-full z-[1000] mt-2 w-64 max-w-[calc(100vw-2rem)] animate-fade-in overflow-hidden rounded-card border border-line bg-surface shadow-popover",
            align === "end" ? "right-0" : "left-0",
            className,
          )}
        >
          <CloseContext.Provider value={() => setOpen(false)}>{children}</CloseContext.Provider>
        </div>
      )}
    </div>
  )
}

const itemClasses = (tone: "default" | "danger") =>
  cn(
    "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left text-sm no-underline transition-colors duration-150 lg:min-h-9",
    tone === "danger" ? "text-red-600 hover:bg-red-50 [&_svg]:text-red-600" : "text-ink hover:bg-slate-100 [&_svg]:text-muted",
  )

/** Action du menu : lien (`href`) ou bouton (`onClick`). */
export function DropdownMenuItem({
  href,
  onClick,
  tone = "default",
  children,
}: {
  href?: string
  onClick?: () => void
  tone?: "default" | "danger"
  children: ReactNode
}) {
  const close = useContext(CloseContext)
  if (href) {
    return (
      <Link href={href} role="menuitem" onClick={() => { close(); onClick?.() }} className={itemClasses(tone)}>
        {children}
      </Link>
    )
  }
  return (
    <button type="button" role="menuitem" onClick={() => { close(); onClick?.() }} className={itemClasses(tone)}>
      {children}
    </button>
  )
}

/** En-tête d'information en haut du menu (nom, e-mail…). */
export function DropdownMenuHeader({ children }: { children: ReactNode }) {
  return <div className="border-b border-line px-4 py-3">{children}</div>
}

/** Groupe d'actions, avec un séparateur optionnel au-dessus. */
export function DropdownMenuGroup({ children }: { children: ReactNode }) {
  return <div className="p-1.5">{children}</div>
}

export function DropdownMenuSeparator() {
  return <div role="separator" className="-mx-1.5 my-1.5 h-px bg-line" />
}
