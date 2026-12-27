import type { ComponentProps } from "react"
import { cn } from "@/lib/cn"

export type AlertTone = "danger" | "success" | "warning" | "info"

const tones: Record<AlertTone, string> = {
  danger: "border-red-200 bg-red-50 text-red-800",
  success: "border-green-200 bg-green-50 text-green-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  info: "border-brand-200 bg-brand-50 text-brand-800",
}

/** Message d'information, d'erreur ou de succès dans un encadré coloré. */
export function Alert({ tone = "info", className, ...props }: ComponentProps<"div"> & { tone?: AlertTone }) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("rounded-control border px-4 py-3 text-sm leading-relaxed", tones[tone], className)}
      {...props}
    />
  )
}
