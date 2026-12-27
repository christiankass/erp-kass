"use client"

import type { Dictionary } from "@/lib/i18n/getDictionary"

import Link from "next/link"
import { usePathname } from "next/navigation"
import Image from "next/image"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/cn"
import { findActiveLink, getNavSections, shortTitle, type NavLink } from "@/components/navigation"

/**
 * Menu latéral de l'ERP : fond clair, une section repliable par application.
 * La section de la page affichée est ouverte ; les autres restent repliées
 * (toutes ouvertes quand l'entreprise n'a que deux applications ou moins).
 */
export default function Sidebar({
  activeModules = [],
  isMainCompany = false,
  companyName,
  dict,
}: {
  activeModules?: string[]
  isMainCompany?: boolean
  companyName?: string
  dict: Dictionary
}) {
  const pathname = usePathname()
  const sections = getNavSections(dict, isMainCompany, activeModules)
  const active = findActiveLink(sections, pathname)
  const fewApps = sections.filter(s => s.moduleId).length <= 2

  const renderLink = (link: NavLink) => {
    const isActive = active?.link.href === link.href
    const Icon = link.icon
    return (
      <Link
        key={link.href}
        href={link.href}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "group flex min-h-11 items-center gap-2.5 rounded-control px-3 py-2 text-sm font-medium no-underline transition-colors duration-150 lg:min-h-9 lg:py-1.5",
          isActive ? "bg-primary-light text-primary-dark" : "text-slate-600 hover:bg-slate-100 hover:text-ink",
        )}
      >
        <Icon size={18} strokeWidth={1.75} className={cn("shrink-0", isActive ? "text-primary" : "text-slate-400 group-hover:text-slate-600")} />
        <span className="min-w-0 wrap-break-word">{link.label}</span>
      </Link>
    )
  }

  return (
    <aside className="flex h-full w-full flex-col bg-surface">
      {/* Pas de trait vertical dans la bande du haut : logo et barre du haut forment un seul en-tête ; le trait sépare seulement le menu du contenu. */}
      <Link href="/" aria-label={dict.sidebar.home} className="flex h-topbar shrink-0 items-center gap-3 border-b border-line px-5 no-underline">
        <Image src="/logo-mark.png" alt="" width={256} height={149} className="h-7 w-auto shrink-0" priority />
        <span className="min-w-0">
          <span className="block text-[0.9375rem] leading-tight font-semibold tracking-tight text-brand-950">kassOne</span>
          {companyName && <span className="block truncate text-xs leading-tight text-muted">{companyName}</span>}
        </span>
      </Link>
      <nav aria-label="Menu principal" className="flex-1 space-y-0.5 overflow-y-auto overscroll-contain border-r border-line px-3 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {sections.map(section => {
          if (section.bare) {
            return <div key={section.title} className="space-y-0.5 pb-2">{section.links.map(renderLink)}</div>
          }
          const containsActive = active?.section === section
          const SectionIcon = section.icon
          return (
            // key : la section se replie ou s'ouvre de nouveau quand on change d'application
            <details key={section.title + (containsActive ? ":on" : "")} open={containsActive || fewApps} className="group/section">
              <summary
                className={cn(
                  "group/summary flex min-h-11 cursor-pointer list-none items-center gap-2.5 rounded-control px-3 py-2 text-sm font-medium transition-colors duration-150 select-none lg:min-h-9 lg:py-1.5 [&::-webkit-details-marker]:hidden",
                  containsActive ? "text-ink" : "text-slate-600 hover:bg-slate-100 hover:text-ink",
                )}
              >
                {SectionIcon && <SectionIcon size={18} strokeWidth={1.75} className={cn("shrink-0", containsActive ? "text-ink" : "text-slate-400 group-hover/summary:text-slate-600")} aria-hidden="true" />}
                <span className="min-w-0 flex-1 wrap-break-word">{shortTitle(section.title)}</span>
                <ChevronRight size={14} className="shrink-0 text-slate-400 transition-transform duration-150 group-open/section:rotate-90" aria-hidden="true" />
              </summary>
              {/* Pages de l'application, en retrait sous son nom */}
              <div className="ml-[1.1rem] space-y-0.5 border-l border-line py-1 pl-1.5">{section.links.map(renderLink)}</div>
            </details>
          )
        })}
      </nav>
    </aside>
  )
}
