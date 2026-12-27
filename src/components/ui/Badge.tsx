import type { ComponentProps } from "react"
import { cn } from "@/lib/cn"

export type BadgeTone = "success" | "info" | "warning" | "danger" | "neutral" | "purple"

const tones: Record<BadgeTone, string> = {
  success: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 before:bg-emerald-500",
  info: "bg-brand-50 text-brand-700 ring-brand-600/20 before:bg-brand-500",
  warning: "bg-amber-50 text-amber-800 ring-amber-600/25 before:bg-amber-500",
  danger: "bg-red-50 text-red-700 ring-red-600/20 before:bg-red-500",
  neutral: "bg-slate-50 text-slate-700 ring-slate-500/20 before:bg-slate-400",
  purple: "bg-violet-50 text-violet-700 ring-violet-600/20 before:bg-violet-500",
}

type BadgeProps = ComponentProps<"span"> & {
  tone?: BadgeTone
  /** Affiche la pastille de couleur avant le texte (par défaut : oui) */
  dot?: boolean
}

export function Badge({ tone = "neutral", dot = true, className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[0.8125rem] leading-5 font-medium whitespace-nowrap ring-1 ring-inset md:text-xs",
        dot && "before:block before:size-1.5 before:shrink-0 before:rounded-full before:content-['']",
        tones[tone],
        className,
      )}
      {...props}
    />
  )
}
