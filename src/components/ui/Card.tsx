import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/cn"

type CardProps = ComponentProps<"div"> & {
  /** Retire le remplissage intérieur (ex. carte qui contient un tableau) */
  flush?: boolean
}

/** Classes d'une carte, pour donner l'apparence d'une carte à un autre élément (ex. un formulaire). */
export const cardClasses =
  "rounded-card border border-line/80 bg-surface p-5 shadow-card transition-shadow duration-200 hover:shadow-card-hover md:p-7"

export function Card({ className, flush, ...props }: CardProps) {
  return (
    <div
      className={cn(cardClasses, flush && "p-0 md:p-0", className)}
      {...props}
    />
  )
}

/** En-tête de carte : titre à gauche, actions éventuelles à droite. */
export function CardHeader({
  title,
  description,
  actions,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <div className={cn("mb-5 flex flex-wrap items-start justify-between gap-3", className)}>
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}
