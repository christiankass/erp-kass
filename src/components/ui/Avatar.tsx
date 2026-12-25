import { cn } from "@/lib/cn"

/** Pastille ronde avec les initiales d'une personne. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-[0.8rem] font-bold text-primary-dark", className)}
    >
      {name.substring(0, 2).toUpperCase()}
    </span>
  )
}
