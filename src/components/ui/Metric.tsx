import type { ReactNode } from "react"
import { cn } from "@/lib/cn"
import { Card } from "./Card"

/** Petite carte « libellé + valeur » (montants, compteurs en tête de liste). */
export function Metric({ label, value, valueClassName, className }: { label: ReactNode; value: ReactNode; valueClassName?: string; className?: string }) {
  return (
    <Card className={cn("p-4 md:p-5", className)}>
      <div className="text-sm font-medium text-muted">{label}</div>
      <div className={cn("mt-1 text-xl font-semibold tracking-tight tabular-nums wrap-anywhere text-ink md:text-2xl", valueClassName)}>{value}</div>
    </Card>
  )
}

/** Grille de petites cartes : une colonne sur téléphone, puis autant que la largeur le permet. */
export function MetricGrid({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mb-6 grid grid-cols-1 gap-4 sm:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]", className)}>{children}</div>
}
