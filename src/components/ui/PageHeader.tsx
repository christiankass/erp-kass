import type { ReactNode } from "react"
import { cn } from "@/lib/cn"

/** En-tête de page : titre (et sous-titre) à gauche, actions à droite ; les actions passent dessous sur téléphone. */
export function PageHeader({
  title,
  subtitle,
  actions,
  className,
}: {
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <div className={cn("mb-6 flex flex-wrap items-center justify-between gap-4 md:mb-10", className)}>
      <div className="min-w-0">
        <h1 className="text-2xl leading-tight font-extrabold tracking-[-0.02em] text-ink md:text-[2rem]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted md:text-[0.95rem]">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
