"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"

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
      <div style={{ backgroundColor: 'var(--bg-color)', minHeight: '100vh' }}>
        {children}
      </div>
    )
  }

  // Home page: Landing if not logged in, Dashboard if logged in
  if (pathname === '/' && !sidebar) {
    return <>{children}</>
  }

  return (
    <div className={`erp-layout${menuOpen ? ' menu-open' : ''}`}>
      {sidebar}
      {sidebar && (
        <div className="erp-sidebar-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />
      )}
      <div className="erp-main-wrapper">
        {sidebar && (
          <button
            type="button"
            className="erp-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        )}
        {topbar}
        <main className="erp-content">
          {children}
        </main>
      </div>
    </div>
  )
}
