import Link from "next/link"
import type { ReactNode } from "react"
import { cn } from "@/lib/cn"

/** Rangée de filtres sous forme de pastilles cliquables (liens). */
export function FilterTabs({ items, className }: { items: { href: string; label: ReactNode; active: boolean }[]; className?: string }) {
  return (
    <nav className={cn("mb-4 flex flex-wrap gap-2", className)}>
      {items.map(item => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={cn(
            "inline-flex min-h-11 items-center rounded-control px-3 py-1.5 text-[0.8rem] font-semibold no-underline transition-colors duration-200 lg:min-h-0",
            item.active ? "bg-primary text-white shadow-primary" : "bg-slate-100 text-ink hover:bg-slate-200",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
