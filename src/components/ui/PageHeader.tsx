import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import type { ReactNode } from "react"
import { cn } from "@/lib/cn"

/** En-tête de page : titre (et sous-titre) à gauche, actions à droite ; sur téléphone, les actions passent dessous, empilées sur toute la largeur. */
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
    <div className={cn("mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8", className)}>
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-2 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-muted no-underline hover:text-ink lg:min-h-0">
            <ArrowLeft size={14} /> {back.label}
          </Link>
        )}
        <h1 className="text-[1.375rem] leading-tight font-semibold tracking-tight text-ink md:text-[1.625rem]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {/* Téléphone : une action par ligne, sur toute la largeur ; à partir de 640 px : en ligne */}
      {actions && (
        <div className="flex w-full flex-col items-start gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center max-sm:[&>[data-slot=button]]:self-stretch max-sm:[&>form]:self-stretch max-sm:[&>form>[data-slot=button]]:w-full">
          {actions}
        </div>
      )}
    </div>
  )
}
