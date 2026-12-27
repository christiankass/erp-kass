"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Loader2, Search, X } from "lucide-react"
import { cn } from "@/lib/cn"
import { Input } from "./Form"
import { IconButton } from "./IconButton"

/**
 * Barre de recherche d'une liste. Elle écrit le texte saisi dans l'adresse (`?q=…` par défaut) :
 * la page serveur lit ce paramètre et filtre la liste. Sans JavaScript, Entrée envoie le formulaire.
 */
export function SearchInput({
  defaultValue = "",
  placeholder = "Rechercher…",
  label = "Rechercher",
  param = "q",
  className,
}: {
  defaultValue?: string
  placeholder?: string
  label?: string
  param?: string
  className?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [value, setValue] = useState(defaultValue)
  const [pending, startTransition] = useTransition()
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  function apply(next: string) {
    const params = new URLSearchParams(window.location.search)
    const trimmed = next.trim()
    if (trimmed) params.set(param, trimmed)
    else params.delete(param)
    const query = params.toString()
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }))
  }

  function onChange(next: string) {
    setValue(next)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => apply(next), 250)
  }

  return (
    <form
      role="search"
      className={cn("relative w-full min-w-0", className)}
      onSubmit={e => { e.preventDefault(); if (timer.current) clearTimeout(timer.current); apply(value) }}
    >
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Search className="size-4" aria-hidden="true" />}
      </span>
      <Input
        ref={input}
        type="search"
        name={param}
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => { if (e.key === "Escape" && value) { e.preventDefault(); onChange("") } }}
        placeholder={placeholder}
        aria-label={label}
        autoComplete="off"
        className="pl-9 pr-12 lg:pr-10 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value && (
        <IconButton
          label="Effacer la recherche"
          size="sm"
          className="absolute inset-y-0 right-0 my-auto lg:right-1"
          onClick={() => { onChange(""); input.current?.focus() }}
        >
          <X className="size-4" aria-hidden="true" />
        </IconButton>
      )}
    </form>
  )
}
