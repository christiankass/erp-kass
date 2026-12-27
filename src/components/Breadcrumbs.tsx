"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight, Home } from "lucide-react"
import type { Dictionary } from "@/lib/i18n/getDictionary"
import { findActiveLink, getNavSections, shortTitle } from "@/components/navigation"

/**
 * Fil d'Ariane de la barre du haut, tiré du plan de navigation :
 * Accueil › Application › Page. Sur téléphone, seul le nom de la page reste visible.
 */
export default function Breadcrumbs({ dict, isMainCompany = false, fallback }: { dict: Dictionary; isMainCompany?: boolean; fallback: string }) {
  const pathname = usePathname()
  const active = findActiveLink(getNavSections(dict, isMainCompany), pathname)
  const isHome = !active || active.link.href === "/"
  const onLinkPage = active && pathname === active.link.href

  if (isHome) {
    return <p className="line-clamp-2 text-sm leading-tight font-semibold wrap-break-word text-ink sm:truncate sm:text-[0.9375rem]">{fallback}</p>
  }

  return (
    <nav aria-label="Fil d'Ariane" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-1.5 text-sm">
        <li className="-ml-1.5 hidden shrink-0 lg:block">
          <Link href="/" aria-label={dict.sidebar.home} className="flex size-7 items-center justify-center rounded-md text-slate-400 no-underline hover:bg-slate-100 hover:text-ink">
            <Home size={16} strokeWidth={1.75} />
          </Link>
        </li>
        <li className="hidden shrink-0 text-slate-300 lg:block" aria-hidden="true"><ChevronRight size={14} /></li>
        <li className="hidden min-w-0 shrink truncate text-muted md:block">{shortTitle(active.section.title)}</li>
        <li className="hidden shrink-0 text-slate-300 md:block" aria-hidden="true"><ChevronRight size={14} /></li>
        <li className="line-clamp-2 min-w-0 leading-tight font-semibold wrap-break-word text-ink md:truncate">
          {onLinkPage ? (
            <span aria-current="page">{active.link.label}</span>
          ) : (
            <Link href={active.link.href} className="text-ink no-underline hover:underline">{active.link.label}</Link>
          )}
        </li>
      </ol>
    </nav>
  )
}
