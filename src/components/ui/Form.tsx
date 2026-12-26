import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/cn"

/*
 * Champs de formulaire. Taille de texte 16 px sur téléphone (sinon l'iPhone
 * zoome à chaque saisie), un peu plus petite à partir de la tablette.
 */
const control =
  "min-h-11 w-full min-w-0 rounded-control border border-line bg-slate-50 px-4 py-3 text-base text-ink transition-all duration-200 outline-none md:text-[0.95rem] " +
  "placeholder:text-slate-400 focus:border-primary focus:bg-white focus:ring-3 focus:ring-primary/15 " +
  "disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-red-400"

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cn("mb-2 block text-sm font-semibold text-ink", className)} {...props} />
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, className)} {...props} />
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(control, "cursor-pointer", className)} {...props} />
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-24", className)} {...props} />
}

/** Case à cocher avec son libellé. */
export function Checkbox({ label, className, ...props }: Omit<ComponentProps<"input">, "type"> & { label: ReactNode }) {
  return (
    <label className={cn("flex cursor-pointer items-center gap-2 text-[0.9rem]", className)}>
      <input type="checkbox" className="size-4 shrink-0 cursor-pointer accent-primary" {...props} />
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
  return (
    <div className={cn("mb-5", className)}>
      {label && <Label htmlFor={htmlFor}>{label}</Label>}
      {children}
      {error ? (
        <p className="mt-1.5 text-sm text-red-600">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>
      )}
    </div>
  )
}

/** Grille de champs : une colonne sur téléphone, `cols` colonnes à partir de la tablette. */
export function FieldGrid({ cols = 2, className, ...props }: ComponentProps<"div"> & { cols?: 2 | 3 | 4 }) {
  const grid = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-2 lg:grid-cols-4" }[cols]
  return <div className={cn("grid grid-cols-1 gap-x-5", grid, className)} {...props} />
}

/**
 * Boutons de fin de formulaire, action principale en dernier dans le code :
 * sur téléphone, empilés pleine largeur avec l'action principale en haut ; ensuite, en ligne à droite.
 */
export function FormActions({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end sm:gap-3 max-sm:[&>[data-slot=button]]:w-full", className)} {...props} />
}
