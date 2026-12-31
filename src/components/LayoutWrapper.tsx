"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/cn"
import { IconButton } from "@/components/ui"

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
  // Liens de paiement envoyés aux clients : jamais le menu de l'ERP, même si un employé est connecté
  if (staticPages.includes(pathname) || pathname.startsWith('/payer/')) {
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
    <div className="flex h-dvh overflow-hidden bg-canvas pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] print:block print:h-auto print:overflow-visible print:bg-white">
      {sidebar && (
        <div
          className={cn(
            // Ordinateur : barre latérale fixe. Téléphone et tablette : tiroir qui glisse depuis la gauche.
            "fixed inset-y-0 left-0 z-[1100] w-[min(var(--spacing-sidebar),85vw)] -translate-x-full transition-transform duration-250 ease-out",
            "lg:relative lg:z-10 lg:w-sidebar lg:translate-x-0 lg:transition-none print:hidden",
            menuOpen && "translate-x-0 shadow-popover",
          )}
        >
          {sidebar}
        </div>
      )}
      {sidebar && (
        <div
          className={cn(
            "fixed inset-0 z-[1050] bg-slate-950/40 backdrop-blur-[2px] transition-opacity duration-250 lg:hidden print:hidden",
            menuOpen ? "opacity-100" : "pointer-events-none opacity-0",
          )}
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden print:block print:overflow-visible">
        {sidebar && (
          <IconButton
            label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            tone={menuOpen ? "inverse" : "neutral"}
            className={cn(
              "absolute top-[calc((var(--spacing-topbar)-44px)/2)] left-2 z-[6] size-11 lg:hidden print:hidden",
              !menuOpen && "text-ink",
              menuOpen && "fixed left-[calc(min(var(--spacing-sidebar),85vw)+0.5rem)] z-[1101]",
            )}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </IconButton>
        )}
        {topbar}
        {/* Téléphone : dans un formulaire, les boutons (sauf petits) occupent toute la largeur */}
        <main className="flex-1 overflow-y-auto max-sm:[&_form_[data-slot=button]:not([data-size=sm]):not([data-size=icon])]:w-full p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:p-6 md:pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:p-8 print:overflow-visible print:p-0">
          {/* Grand écran : contenu limité à 1536 px de large, centré */}
          <div className="mx-auto w-full max-w-screen-2xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
