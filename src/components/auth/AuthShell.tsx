import Image from "next/image"
import type { ReactNode } from "react"
import { cn } from "@/lib/cn"

/**
 * Mise en page des écrans de connexion et d'inscription : carte centrée avec le logo.
 * Compacte pour tenir sans défilement dans un écran de PC, même zoomé à 125 %.
 */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  wide = false,
}: {
  title: ReactNode
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4 sm:p-6">
      <div
        className={cn(
          "mx-auto w-full rounded-card border border-line/80 bg-surface p-6 shadow-auth sm:px-10 sm:py-8",
          wide ? "max-w-[850px]" : "max-w-[450px]",
        )}
      >
        <div className="mb-6 text-center">
          <Image src="/logo_v2.png" alt="kassOne Logo" width={200} height={75} className="mx-auto mb-3 h-auto w-28 sm:w-32" priority />
          <h2 className="text-2xl font-extrabold text-ink">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>
        {children}
        {footer && <div className="mt-6 text-center text-sm text-muted">{footer}</div>}
      </div>
    </div>
  )
}
