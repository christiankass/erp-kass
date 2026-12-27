import type { ComponentProps } from "react"
import { cn } from "@/lib/cn"

export type IconButtonTone = "neutral" | "primary" | "danger" | "inverse"
export type IconButtonSize = "sm" | "md"

const tones: Record<IconButtonTone, string> = {
  neutral: "text-slate-500 hover:bg-slate-100 hover:text-ink",
  primary: "text-primary-dark hover:bg-primary-light",
  danger: "text-red-500 hover:bg-red-50 hover:text-red-600",
  inverse: "text-white/80 hover:bg-white/10 hover:text-white",
}

const sizes: Record<IconButtonSize, string> = {
  // 44 px sur écran tactile, plus compact sur ordinateur
  sm: "size-11 rounded-md lg:size-8",
  md: "size-11 rounded-control lg:size-10",
}

/** Classes d'un bouton-icône, pour un lien qui doit avoir la même apparence. */
export function iconButtonClasses({ tone = "neutral", size = "md", className }: { tone?: IconButtonTone; size?: IconButtonSize; className?: string } = {}) {
  return cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center transition-colors duration-200 outline-none",
    "focus-visible:ring-3 focus-visible:ring-primary/35 disabled:pointer-events-none disabled:opacity-40",
    tones[tone],
    sizes[size],
    className,
  )
}

/**
 * Bouton qui ne montre qu'une icône (fermer, supprimer une ligne, copier…).
 * `label` est obligatoire : il est lu par les lecteurs d'écran et affiché au survol.
 */
export function IconButton({
  label,
  tone,
  size,
  className,
  type = "button",
  title,
  ...props
}: Omit<ComponentProps<"button">, "aria-label"> & { label: string; tone?: IconButtonTone; size?: IconButtonSize }) {
  return <button type={type} aria-label={label} title={title ?? label} className={iconButtonClasses({ tone, size, className })} {...props} />
}
