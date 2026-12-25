"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/cn"

export default function LayoutWrapper({ 
  children, 
  sidebar, 
  topbar 
}: { 
  children: React.ReactNode, 
  sidebar: React.ReactNode, 
  topbar: React.ReactNode 
}) {
  const pathname = usePathname()
  // Menu latéral sur téléphone : replié par défaut, ouvert par le bouton ☰
  // On retient la page où le menu a été ouvert : dès qu'on navigue, il se referme.
  const [menuOpenedOn, setMenuOpenedOn] = useState<string | null>(null)
  const menuOpen = menuOpenedOn !== null && menuOpenedOn === pathname
  const setMenuOpen = (open: boolean) => setMenuOpenedOn(open ? pathname : null)

  // Empêcher la page de défiler derrière le menu ouvert
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  // Pages that never use the ERP layout
  const staticPages = ['/about', '/partners', '/careers', '/privacy', '/documentation']
  if (staticPages.includes(pathname)) {
    return <>{children}</>
  }

  // Pages with a specific auth background
  if (pathname === '/login' || pathname === '/register') {
    return (
      <div className="min-h-screen bg-canvas">
        {children}
      </div>
    )
  }

  // Home page: Landing if not logged in, Dashboard if logged in
  if (pathname === '/' && !sidebar) {
    return <>{children}</>
  }

  return (
    <div className="flex h-screen overflow-hidden bg-canvas print:block print:h-auto print:overflow-visible print:bg-white">
      {sidebar && (
        <div
          className={cn(
            // Ordinateur : barre latérale fixe. Téléphone et tablette : tiroir qui glisse depuis la gauche.
            "fixed inset-y-0 left-0 z-[1100] w-[min(var(--spacing-sidebar),85vw)] -translate-x-full transition-transform duration-250 ease-out",
            "lg:static lg:z-10 lg:w-sidebar lg:translate-x-0 lg:transition-none print:hidden",
            menuOpen && "translate-x-0 shadow-[8px_0_30px_rgb(15_23_42/0.25)]",
          )}
        >
          {sidebar}
        </div>
      )}
      {sidebar && (
        <div
          className={cn(
            "fixed inset-0 z-[1050] bg-slate-900/45 transition-opacity duration-250 lg:hidden print:hidden",
            menuOpen ? "opacity-100" : "pointer-events-none opacity-0",
          )}
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden print:block print:overflow-visible">
        {sidebar && (
          <button
            type="button"
            className={cn(
              "absolute top-[calc((var(--spacing-topbar)-44px)/2)] left-2 z-[6] flex size-11 cursor-pointer items-center justify-center rounded-control text-ink active:bg-slate-100 lg:hidden print:hidden",
              menuOpen && "fixed left-[calc(min(var(--spacing-sidebar),85vw)+0.5rem)] z-[1101] text-white active:bg-white/10",
            )}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        )}
        {topbar}
        {/* « erp-content » : repère des règles de rattrapage mobile de src/styles/legacy.css (supprimé en fin de conversion) */}
        <main className="erp-content flex-1 overflow-y-auto p-4 md:p-6 lg:p-10 print:overflow-visible print:p-0">
          {children}
        </main>
      </div>
    </div>
  )
}
