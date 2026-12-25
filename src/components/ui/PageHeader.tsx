import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import type { ReactNode } from "react"
import { cn } from "@/lib/cn"

/** En-tête de page : titre (et sous-titre) à gauche, actions à droite ; les actions passent dessous sur téléphone. */
export function PageHeader({
  title,
  subtitle,
  actions,
  back,
  className,
}: {
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  /** Lien de retour affiché au-dessus du titre */
  back?: { href: string; label: ReactNode }
  className?: string
}) {
  return (
    <div className={cn("mb-6 flex flex-wrap items-center justify-between gap-4 md:mb-10", className)}>
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-primary no-underline hover:text-primary-dark">
            <ArrowLeft size={14} /> {back.label}
          </Link>
        )}
        <h1 className="text-2xl leading-tight font-extrabold tracking-[-0.02em] text-ink md:text-[2rem]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted md:text-[0.95rem]">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
