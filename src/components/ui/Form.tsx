import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/cn"

/*
 * Champs de formulaire. Taille de texte 16 px sur téléphone (sinon l'iPhone
 * zoome à chaque saisie), un peu plus petite à partir de la tablette.
 */
const control =
  "min-h-11 w-full min-w-0 rounded-control border border-line-strong bg-surface px-3 py-2.5 text-base text-ink shadow-control transition-[border-color,box-shadow] duration-150 outline-none md:text-sm lg:min-h-10 lg:py-2 " +
  "placeholder:text-slate-400 hover:border-slate-400 focus:border-primary focus:ring-3 focus:ring-primary/20 " +
  "disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-70 aria-invalid:border-red-500 aria-invalid:focus:ring-red-500/20"

const selectArrow =
  "appearance-none bg-[length:1rem] bg-[position:right_0.75rem_center] bg-no-repeat pr-9 bg-[image:url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2024%2024%27%20fill=%27none%27%20stroke=%27%2364748b%27%20stroke-width=%272%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%3E%3Cpath%20d=%27m6%209%206%206%206-6%27/%3E%3C/svg%3E)]"

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cn("mb-1.5 block text-sm font-medium text-slate-700", className)} {...props} />
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, className)} {...props} />
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  // Flèche dessinée par le design system (la flèche native change d'un navigateur à l'autre)
  return <select className={cn(control, selectArrow, "cursor-pointer", className)} {...props} />
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-24", className)} {...props} />
}

/** Case à cocher avec son libellé. */
export function Checkbox({ label, className, ...props }: Omit<ComponentProps<"input">, "type"> & { label: ReactNode }) {
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-center gap-2.5 text-sm lg:min-h-0", className)}>
      <input type="checkbox" className="size-4 shrink-0 cursor-pointer rounded accent-primary" {...props} />
      <span className="font-medium">{label}</span>
    </label>
  )
}

/** Bloc libellé + champ + aide ou erreur. */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  className,
  children,
}: {
  label?: ReactNode
  htmlFor?: string
  hint?: ReactNode
  error?: ReactNode
  className?: string
  children: ReactNode
}) {
  // Trois rangées (libellé, champ, message) : dans une rangée de champs (FieldGrid ou fieldRowClasses),
  // elles se calent sur celles des voisins, et les champs restent alignés même si un libellé passe à la ligne.
  return (
    <div data-slot="field" className={cn("mb-5 grid grid-cols-1", className)}>
      {label ? <Label htmlFor={htmlFor} className="self-end">{label}</Label> : <span aria-hidden="true" />}
      <div className="min-w-0">{children}</div>
      {error ? (
        <p className="mt-1.5 text-sm text-red-600">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>
      )}
    </div>
  )
}

/**
 * Classes d'une rangée de champs côte à côte (grille faite à la main) : chaque enfant occupe trois rangées
 * et les champs (Field) partagent la hauteur des libellés et des messages de leurs voisins.
 * Ne pas mettre d'écart vertical (gap-y) : l'espacement vient de la marge des champs.
 */
export const fieldRowClasses = "[&>*]:row-span-3 [&>[data-slot=field]]:grid-rows-subgrid"

/** Grille de champs : une colonne sur téléphone, `cols` colonnes à partir de la tablette (ou du téléphone large avec `from="sm"`). */
export function FieldGrid({ cols = 2, from = "md", className, ...props }: ComponentProps<"div"> & { cols?: 2 | 3 | 4; from?: "sm" | "md" }) {
  const grid = from === "sm"
    ? { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[cols]
    : { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-2 lg:grid-cols-4" }[cols]
  return <div className={cn("grid grid-cols-1 gap-x-5", fieldRowClasses, grid, className)} {...props} />
}

/**
 * Boutons de fin de formulaire, action principale en dernier dans le code :
 * sur téléphone, empilés pleine largeur avec l'action principale en haut ; ensuite, en ligne à droite.
 * Dans une fenêtre (Modal), ils restent collés en bas, visibles même quand le formulaire défile.
 */
export function FormActions({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="form-actions" className={cn("mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end sm:gap-3 max-sm:[&>[data-slot=button]]:w-full", className)} {...props} />
}
