import type { ComponentProps } from "react"
import { cn } from "@/lib/cn"
import { TableFrame } from "./TableFrame"

/**
 * Affichage en fiches sous 768 px : chaque ligne devient un bloc, chaque cellule une ligne
 * « titre de colonne · valeur » (le titre vient de `data-label`, posé par TableFrame).
 */
// Chaîne assemblée sans tailwind-merge, qui confondrait ces variantes entre elles
const stacked = [
  "max-md:block max-md:[&_thead]:hidden max-md:[&_tbody]:block max-md:[&_tbody>tr]:block",
  "max-md:[&_tbody>tr]:border-b max-md:[&_tbody>tr]:border-line max-md:[&_tbody>tr]:px-3 max-md:[&_tbody>tr]:py-3 min-[400px]:max-md:[&_tbody>tr]:px-4 max-md:[&_tbody>tr:last-child]:border-b-0",
  "max-md:[&_tbody>tr>td]:flow-root max-md:[&_tbody>tr>td]:border-0 max-md:[&_tbody>tr>td]:px-0 max-md:[&_tbody>tr>td]:py-1.5 max-md:[&_tbody>tr>td]:text-right max-md:[&_tbody>tr>td]:wrap-anywhere max-md:[&_tbody>tr>td]:whitespace-normal",
  "max-md:[&_tbody>tr>td[data-label]]:before:float-left max-md:[&_tbody>tr>td[data-label]]:before:mr-4 max-md:[&_tbody>tr>td[data-label]]:before:max-w-[45%] max-md:[&_tbody>tr>td[data-label]]:before:text-left",
  "max-md:[&_tbody>tr>td[data-label]]:before:text-xs max-md:[&_tbody>tr>td[data-label]]:before:leading-6 max-md:[&_tbody>tr>td[data-label]]:before:font-semibold max-md:[&_tbody>tr>td[data-label]]:before:tracking-wider max-md:[&_tbody>tr>td[data-label]]:before:text-muted max-md:[&_tbody>tr>td[data-label]]:before:uppercase",
  "max-md:[&_tbody>tr>td[data-label]]:before:content-[attr(data-label)]",
  // Contenus en ligne (avatar + nom, boutons d'action) : calés à droite comme le texte
  "max-md:[&_tbody>tr>td>div]:justify-end max-md:[&_tbody>tr>td>form]:justify-end",
  // Groupe de boutons dans une cellule : sous le titre, sur toute la largeur, calé à droite
  "max-md:[&_tbody>tr>td>div:has([data-slot=button])]:clear-left max-md:[&_tbody>tr>td>div:has([data-slot=button])]:pt-1 max-md:[&_tbody>tr>td>.flex-col]:items-end max-md:[&_tbody>tr>td>[data-slot=button]]:ml-auto",
  // Ligne vide (cellule fusionnée, sans titre) : texte centré
  "max-md:[&_tbody>tr>td[colspan]:not([data-label])]:text-center",
].join(" ")

// Même affichage jusqu'à 1024 px (tableaux de saisie, trop larges pour une tablette)
const stackedLg = [
  "max-lg:block max-lg:[&_thead]:hidden max-lg:[&_tbody]:block max-lg:[&_tbody>tr]:block",
  "max-lg:[&_tbody>tr]:border-b max-lg:[&_tbody>tr]:border-line max-lg:[&_tbody>tr]:px-3 max-lg:[&_tbody>tr]:py-3 min-[400px]:max-lg:[&_tbody>tr]:px-4 max-lg:[&_tbody>tr:last-child]:border-b-0",
  "max-lg:[&_tbody>tr>td]:flow-root max-lg:[&_tbody>tr>td]:border-0 max-lg:[&_tbody>tr>td]:px-0 max-lg:[&_tbody>tr>td]:py-1.5 max-lg:[&_tbody>tr>td]:text-right max-lg:[&_tbody>tr>td]:wrap-anywhere max-lg:[&_tbody>tr>td]:whitespace-normal",
  "max-lg:[&_tbody>tr>td[data-label]]:before:float-left max-lg:[&_tbody>tr>td[data-label]]:before:mr-4 max-lg:[&_tbody>tr>td[data-label]]:before:max-w-[45%] max-lg:[&_tbody>tr>td[data-label]]:before:text-left",
  "max-lg:[&_tbody>tr>td[data-label]]:before:text-xs max-lg:[&_tbody>tr>td[data-label]]:before:leading-6 max-lg:[&_tbody>tr>td[data-label]]:before:font-semibold max-lg:[&_tbody>tr>td[data-label]]:before:tracking-wider max-lg:[&_tbody>tr>td[data-label]]:before:text-muted max-lg:[&_tbody>tr>td[data-label]]:before:uppercase",
  "max-lg:[&_tbody>tr>td[data-label]]:before:content-[attr(data-label)]",
  // Contenus en ligne (avatar + nom, boutons d'action) : calés à droite comme le texte
  "max-lg:[&_tbody>tr>td>div]:justify-end max-lg:[&_tbody>tr>td>form]:justify-end",
  // Groupe de boutons dans une cellule : sous le titre, sur toute la largeur, calé à droite
  "max-lg:[&_tbody>tr>td>div:has([data-slot=button])]:clear-left max-lg:[&_tbody>tr>td>div:has([data-slot=button])]:pt-1 max-lg:[&_tbody>tr>td>.flex-col]:items-end max-lg:[&_tbody>tr>td>[data-slot=button]]:ml-auto",
  // Ligne vide (cellule fusionnée, sans titre) : texte centré
  "max-lg:[&_tbody>tr>td[colspan]:not([data-label])]:text-center",
].join(" ")

/**
 * Tableau dans son cadre. Sur téléphone, les lignes passent en fiches (`stackOnMobile`, par défaut) ;
 * `stackOnMobile="lg"` garde les fiches jusqu'à 1024 px (tablette comprise) ;
 * avec `stackOnMobile={false}`, le tableau garde ses colonnes et défile horizontalement.
 */
export function Table({
  className,
  containerClassName,
  stackOnMobile = true,
  ...props
}: ComponentProps<"table"> & { containerClassName?: string; stackOnMobile?: boolean | "lg" }) {
  return (
    <TableFrame className={cn("overflow-x-auto rounded-xl border border-line bg-surface [-webkit-overflow-scrolling:touch]", containerClassName)}>
      <table className={cn("w-full border-separate border-spacing-0 text-left", className) + (stackOnMobile === "lg" ? " " + stackedLg : stackOnMobile ? " " + stacked : "")} {...props} />
    </TableFrame>
  )
}

export function THead(props: ComponentProps<"thead">) {
  return <thead {...props} />
}

export function TBody({ className, ...props }: ComponentProps<"tbody">) {
  return <tbody className={cn("[&>tr:last-child>td]:border-b-0", className)} {...props} />
}

export function Tr({ className, ...props }: ComponentProps<"tr">) {
  return <tr className={cn("transition-colors [&:hover>td]:bg-slate-100", className)} {...props} />
}

export function Th({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      className={cn(
        "border-b border-line bg-slate-50 p-3 text-xs font-semibold tracking-wider whitespace-nowrap text-muted uppercase md:px-4 md:py-5 md:text-[0.85rem]",
        className,
      )}
      {...props}
    />
  )
}

export function Td({ className, ...props }: ComponentProps<"td">) {
  return <td className={cn("border-b border-line p-3 text-[0.9rem] text-ink md:px-4 md:py-5 md:text-[0.95rem]", className)} {...props} />
}

/** Ligne affichée quand le tableau est vide. */
export function EmptyRow({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="p-8 text-center text-sm text-muted">
        {children}
      </td>
    </tr>
  )
}
