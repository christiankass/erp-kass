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
            "inline-flex min-h-11 items-center rounded-control border px-3 py-1.5 text-[0.8125rem] font-medium no-underline transition-colors duration-150 lg:min-h-8",
            item.active ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-slate-600 shadow-control hover:border-slate-400 hover:text-ink",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
