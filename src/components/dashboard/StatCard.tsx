import type { ReactNode } from "react"
import { Card } from "@/components/ui/Card"
import { cn } from "@/lib/cn"
import { formatMoney } from "@/lib/invoicing"

/** Carte de chiffre clé d'un tableau de bord : pastille de couleur, libellé, valeur. */
export function StatCard({ title, value, color, sub, valueClassName }: { title: string; value: ReactNode; color: string; sub?: ReactNode; valueClassName?: string }) {
  return (
    <Card className="p-4 md:p-5">
      <div className="flex items-center gap-2">
        {/* Couleur propre à chaque indicateur, transmise par la page */}
        <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
        <span className="text-sm font-medium text-muted">{title}</span>
      </div>
      <div className={cn("mt-2 text-2xl leading-tight font-semibold tracking-tight tabular-nums wrap-anywhere text-ink md:text-[1.75rem]", valueClassName)}>
        {value}
        {sub && <span className="ml-2 text-sm font-normal tracking-normal text-muted">{sub}</span>}
      </div>
    </Card>
  )
}

/** Grille des cartes de chiffres : une colonne sur téléphone. */
export function StatGrid({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 md:mb-6 md:gap-4 xl:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]", className)}>
      {children}
    </div>
  )
}

/** Grille des listes d'un tableau de bord : deux colonnes sur ordinateur, une sur téléphone. */
export function PanelGrid({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mt-6 grid grid-cols-1 gap-4 md:grid-cols-2", className)}>{children}</div>
}

export function DashboardHeader({ title, subtitle, actions }: { title: string; subtitle: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8">
      <div className="min-w-0">
        <h1 className="text-[1.375rem] leading-tight font-semibold tracking-tight text-ink md:text-[1.625rem]">{title}</h1>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  )
}

export function ListCard({ title, empty, children, isEmpty, action, titleClassName }: { title: string; empty: string; isEmpty: boolean; children: ReactNode; action?: ReactNode; titleClassName?: string }) {
  return (
    <Card className="min-w-0">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className={cn("text-[0.9375rem] font-semibold tracking-tight text-ink", titleClassName)}>{title}</h2>
        {action}
      </div>
      {isEmpty ? (
        <p className="text-sm text-muted">{empty}</p>
      ) : (
        <div className="flex flex-col gap-3">{children}</div>
      )}
    </Card>
  )
}

export function ListRow({ primary, secondary, right }: { primary: ReactNode; secondary?: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line pb-3 last:border-b-0 last:pb-0">
      <div className="min-w-0">
        <div className="text-sm font-medium text-ink">{primary}</div>
        {secondary && <div className="text-[0.8125rem] text-muted">{secondary}</div>}
      </div>
      {right}
    </div>
  )
}

/** Montant arrondi à l'unité, dans la devise de l'entreprise. */
export const formatCurrency = (amount: number, currency: string) => formatMoney(amount, currency, 0)
