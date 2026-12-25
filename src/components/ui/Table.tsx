import type { ComponentProps } from "react"
import { cn } from "@/lib/cn"

/** Tableau dans son cadre : défile horizontalement sur petit écran. */
export function Table({ className, containerClassName, ...props }: ComponentProps<"table"> & { containerClassName?: string }) {
  return (
    <div className={cn("overflow-x-auto rounded-xl border border-line bg-surface [-webkit-overflow-scrolling:touch]", containerClassName)}>
      <table className={cn("w-full border-separate border-spacing-0 text-left", className)} {...props} />
    </div>
  )
}

export function THead(props: ComponentProps<"thead">) {
  return <thead {...props} />
}

export function TBody({ className, ...props }: ComponentProps<"tbody">) {
  return <tbody className={cn("[&>tr:last-child>td]:border-b-0", className)} {...props} />
}

export function Tr({ className, ...props }: ComponentProps<"tr">) {
  return <tr className={cn("transition-colors [&:hover>td]:bg-slate-100", className)} {...props} />
}

export function Th({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      className={cn(
        "border-b border-line bg-slate-50 p-3 text-xs font-semibold tracking-wider whitespace-nowrap text-muted uppercase md:px-4 md:py-5 md:text-[0.85rem]",
        className,
      )}
      {...props}
    />
  )
}

export function Td({ className, ...props }: ComponentProps<"td">) {
  return <td className={cn("border-b border-line p-3 text-[0.9rem] text-ink md:px-4 md:py-5 md:text-[0.95rem]", className)} {...props} />
}

/** Ligne affichée quand le tableau est vide. */
export function EmptyRow({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="p-8 text-center text-sm text-muted">
        {children}
      </td>
    </tr>
  )
}
