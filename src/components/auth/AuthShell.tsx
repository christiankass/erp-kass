import Image from "next/image"
import type { ReactNode } from "react"
import { cn } from "@/lib/cn"

/** Mise en page des écrans de connexion et d'inscription : carte centrée avec le logo. */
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
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4 sm:p-8">
      <div
        className={cn(
          "mx-auto w-full rounded-card border border-line/80 bg-surface p-6 shadow-auth sm:p-10",
          wide ? "max-w-[850px]" : "max-w-[450px]",
        )}
      >
        <div className="mb-8 text-center">
          <Image src="/logo_v2.png" alt="kassOne Logo" width={200} height={75} className="mx-auto mb-4 h-auto w-40 sm:w-[200px]" priority />
          <h2 className="text-2xl font-extrabold text-ink sm:text-[1.75rem]">{title}</h2>
          {subtitle && <p className="text-muted">{subtitle}</p>}
        </div>
        {children}
        {footer && <div className="mt-8 text-center text-muted">{footer}</div>}
      </div>
    </div>
  )
}
