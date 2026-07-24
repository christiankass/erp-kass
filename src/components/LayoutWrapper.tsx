"use client"

import { usePathname } from "next/navigation"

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
    <div className="erp-layout">
      {sidebar}
      <div className="erp-main-wrapper">
        {topbar}
        <main className="erp-content">
          {children}
        </main>
      </div>
    </div>
  )
}
