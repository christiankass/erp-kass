import Link from "next/link"
import type { ComponentProps } from "react"
import { cn } from "@/lib/cn"

export type ButtonVariant = "primary" | "secondary" | "outline" | "danger" | "ghost" | "success" | "danger-soft" | "success-soft" | "primary-soft" | "danger-ghost" | "link" | "danger-link"
export type ButtonSize = "sm" | "md" | "lg" | "icon"

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white shadow-primary hover:bg-primary-dark hover:shadow-primary-hover",
  secondary: "bg-slate-100 text-ink hover:bg-slate-200/80",
  outline: "border-line-strong bg-surface text-ink shadow-control hover:border-slate-400 hover:bg-subtle",
  danger: "bg-red-600 text-white shadow-control hover:bg-red-700",
  success: "bg-emerald-600 text-white shadow-control hover:bg-emerald-700",
  "primary-soft": "bg-primary-light text-primary-dark hover:bg-primary-soft",
  "danger-soft": "bg-red-50 text-red-700 hover:bg-red-100",
  "success-soft": "bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
  "danger-ghost": "bg-transparent px-2 text-red-600 shadow-none hover:bg-red-50 hover:text-red-700",
  ghost: "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-ink",
  // Action discrète dans un tableau ou une liste (« Éditer », « Retirer ») : texte seul, sans fond
  link: "border-0 bg-transparent text-primary shadow-none hover:text-primary-dark hover:underline active:scale-100",
  "danger-link": "border-0 bg-transparent text-red-600 shadow-none hover:text-red-700 hover:underline active:scale-100",
}

const sizes: Record<ButtonSize, string> = {
  // Hauteur de ligne fixée après la taille du texte : <button> et <a> ont ainsi la même hauteur
  // Écran tactile (< 1024 px) : 44 px de haut au minimum ; ordinateur : tailles compactes
  sm: "min-h-11 px-3 py-1.5 text-sm leading-5 lg:min-h-8 lg:text-[0.8125rem]",
  md: "min-h-11 px-4 py-2 text-sm leading-5 lg:min-h-10",
  lg: "min-h-12 px-5 py-3 text-base leading-6",
  icon: "size-11 p-0 lg:size-10",
}

/** Classes d'un bouton : utile pour donner l'apparence d'un bouton à un autre élément. */
export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    "inline-flex max-w-full cursor-pointer items-center justify-center gap-2 rounded-control border border-transparent text-center font-medium whitespace-normal sm:whitespace-nowrap no-underline transition-[color,background-color,border-color,box-shadow,transform] duration-150 outline-none [&_svg]:shrink-0",
    "focus-visible:ring-3 focus-visible:ring-primary/35 focus-visible:ring-offset-1 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    // Les variantes « lien » gardent la taille de texte mais pas les marges intérieures
    (variant === "link" || variant === "danger-link") && "px-0 py-0",
    className,
  )
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize }

/**
 * Repères lus par les règles de mise en page sur téléphone (en-têtes de page, formulaires) :
 * data-slot="button" pour un vrai bouton (pas les variantes « lien »), data-size pour sa taille.
 */
function slotAttributes(variant: ButtonVariant = "primary", size: ButtonSize = "md") {
  return variant === "link" || variant === "danger-link" ? {} : { "data-slot": "button", "data-size": size }
}

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...slotAttributes(variant, size)} {...props} />
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize }

/** Lien de navigation qui a l'apparence d'un bouton. */
export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClasses({ variant, size, className })} {...slotAttributes(variant, size)} {...props} />
}
