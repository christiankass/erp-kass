import type { ReactNode } from "react"
import { cn } from "@/lib/cn"

/**
 * Contenu principal + panneau latéral (souvent un formulaire d'ajout).
 * Empilés sur téléphone et tablette, côte à côte sur ordinateur.
 */
export function SplitLayout({
  children,
  aside,
  asideWidth = "340px",
  className,
}: {
  children: ReactNode
  aside: ReactNode
  asideWidth?: "300px" | "320px" | "340px" | "350px" | "360px" | "380px" | "400px"
  className?: string
}) {
  const cols = {
    "300px": "lg:grid-cols-[minmax(0,1fr)_300px]",
    "320px": "lg:grid-cols-[minmax(0,1fr)_320px]",
    "340px": "lg:grid-cols-[minmax(0,1fr)_340px]",
    "350px": "lg:grid-cols-[minmax(0,1fr)_350px]",
    "360px": "lg:grid-cols-[minmax(0,1fr)_360px]",
    "380px": "lg:grid-cols-[minmax(0,1fr)_380px]",
    "400px": "lg:grid-cols-[minmax(0,1fr)_400px]",
  }[asideWidth]
  return (
    <div className={cn("grid grid-cols-1 items-start gap-6 lg:gap-8", cols, className)}>
      <div className="min-w-0">{children}</div>
      <aside className="min-w-0">{aside}</aside>
    </div>
  )
}
