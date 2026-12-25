import type { ComponentProps } from "react"
import { cn } from "@/lib/cn"

export type BadgeTone = "success" | "info" | "warning" | "danger" | "neutral" | "purple"

const tones: Record<BadgeTone, string> = {
  success: "bg-green-100 text-green-800 before:bg-green-600",
  info: "bg-sky-100 text-sky-800 before:bg-sky-500",
  warning: "bg-amber-100 text-amber-800 before:bg-amber-600",
  danger: "bg-red-100 text-red-800 before:bg-red-500",
  neutral: "bg-slate-100 text-slate-700 before:bg-slate-400",
  purple: "bg-violet-100 text-violet-800 before:bg-violet-500",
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
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.8125rem] font-semibold whitespace-nowrap md:text-xs",
        dot && "before:block before:size-1.5 before:shrink-0 before:rounded-full before:content-['']",
        tones[tone],
        className,
      )}
      {...props}
    />
  )
}
