"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import { cn } from "@/lib/cn"

export type TabItem = {
  href: string
  label: ReactNode
  icon?: ReactNode
  /** Onglet actif aussi sur les sous-pages (ex. /settings/roles/123) ; sinon chemin exact */
  matchPrefix?: boolean
}

/**
 * Onglets de navigation entre pages sœurs (Paramètres…), soulignés sous l'onglet actif.
 * Sur téléphone, la rangée défile horizontalement au lieu de passer à la ligne.
 */
export function Tabs({ items, className, label }: { items: TabItem[]; className?: string; label: string }) {
  const pathname = usePathname()
  return (
    <nav aria-label={label} className={cn("-mx-4 mb-6 overflow-x-auto border-b border-line px-4 md:mx-0 md:mb-8 md:px-0", className)}>
      <ul className="flex min-w-max gap-1 md:gap-2">
        {items.map(item => {
          const active = item.matchPrefix ? pathname === item.href || pathname.startsWith(item.href + "/") : pathname === item.href
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px flex min-h-11 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap no-underline transition-colors duration-150 md:px-3.5",
                  active ? "border-primary text-ink" : "border-transparent text-muted hover:border-line-strong hover:text-ink",
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
