import type { ReactNode } from "react"
import { Card } from "@/components/ui/Card"
import { cn } from "@/lib/cn"
import { formatMoney } from "@/lib/invoicing"

/** Carte de chiffre clé d'un tableau de bord, avec un trait de couleur en bas. */
export function StatCard({ title, value, color, sub, valueClassName }: { title: string; value: ReactNode; color: string; sub?: ReactNode; valueClassName?: string }) {
  return (
    <Card className="relative overflow-hidden px-5 pt-4 pb-7 md:p-7">
      <div className="mb-2 flex items-center justify-between md:mb-4">
        <span className="text-[0.9rem] font-medium text-muted">{title}</span>
      </div>
      <div className={cn("text-2xl leading-tight font-bold wrap-anywhere text-ink md:text-[2rem] md:leading-[1.6]", valueClassName)}>
        {value}
        {sub && <span className="ml-2 text-[0.9rem] font-normal text-muted">{sub}</span>}
      </div>
      <div className="absolute bottom-[0.9rem] left-5 h-1 w-[60px] rounded-xs md:bottom-6 md:left-6" style={{ backgroundColor: color }}></div>
    </Card>
  )
}

/** Grille des cartes de chiffres : une colonne sur téléphone. */
export function StatGrid({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("mb-5 grid grid-cols-1 gap-3 md:mb-8 md:grid-cols-[repeat(auto-fit,minmax(240px,1fr))] md:gap-6", className)}>
      {children}
    </div>
  )
}

/** Grille des listes d'un tableau de bord : deux colonnes sur ordinateur, une sur téléphone. */
export function PanelGrid({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6", className)}>{children}</div>
}

export function DashboardHeader({ title, subtitle, actions }: { title: string; subtitle: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl leading-tight font-extrabold text-ink md:leading-[1.6]">{title}</h1>
        <p className="text-[0.9rem] text-muted">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  )
}

export function ListCard({ title, empty, children, isEmpty, action, titleClassName }: { title: string; empty: string; isEmpty: boolean; children: ReactNode; action?: ReactNode; titleClassName?: string }) {
  return (
    <Card className="min-w-0">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className={cn("text-base font-semibold text-ink", titleClassName)}>{title}</h2>
        {action}
      </div>
      {isEmpty ? (
        <p className="text-[0.9rem] text-muted">{empty}</p>
      ) : (
        <div className="flex flex-col gap-4">{children}</div>
      )}
    </Card>
  )
}

export function ListRow({ primary, secondary, right }: { primary: ReactNode; secondary?: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
      <div className="min-w-0">
        <div className="text-[0.9rem] font-semibold">{primary}</div>
        {secondary && <div className="text-[0.8rem] text-muted">{secondary}</div>}
      </div>
      {right}
    </div>
  )
}

/** Montant arrondi à l'unité, dans la devise de l'entreprise. */
export const formatCurrency = (amount: number, currency: string) => formatMoney(amount, currency, 0)
