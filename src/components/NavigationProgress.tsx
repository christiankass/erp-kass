"use client"

import { usePathname, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"

/*
 * Fine barre bleue en haut de l'écran, qui démarre dès le clic sur un lien interne
 * et disparaît quand la nouvelle page s'affiche. Sur une connexion lente, on voit
 * tout de suite que le clic a été pris en compte, même vers une page sans squelette
 * (fiche client, filtre d'une liste…).
 */
export default function NavigationProgress() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const current = `${pathname}?${searchParams.toString()}`
  // Adresse de la page au moment du clic : la barre s'efface dès que l'adresse change.
  const [startedOn, setStartedOn] = useState<string | null>(null)
  // Nouvelle adresse affichée : la navigation est terminée, on efface la barre
  // (mise à jour pendant le rendu, comme le recommande React pour un état dérivé).
  const [shownOn, setShownOn] = useState(current)
  if (shownOn !== current) {
    setShownOn(current)
    setStartedOn(null)
  }
  const currentRef = useRef(current)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    currentRef.current = current
  }, [current])

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element | null)?.closest?.("a[href]")
      if (!(link instanceof HTMLAnchorElement)) return
      if (link.target && link.target !== "_self") return
      if (link.hasAttribute("download")) return
      let url: URL
      try {
        url = new URL(link.href, window.location.href)
      } catch {
        return // adresse mal formée : on laisse le navigateur faire
      }
      if (url.origin !== window.location.origin) return
      const next = `${url.pathname}?${url.searchParams.toString()}`
      if (next === currentRef.current) return // même page, ou simple ancre (#…)

      setStartedOn(currentRef.current)
      clearTimeout(timer.current)
      // Filet de sécurité : si la page ne change pas (redirection vers la même adresse…)
      timer.current = setTimeout(() => setStartedOn(null), 12000)
    }
    // Phase de capture : Link de Next annule l'événement (preventDefault) avant qu'il ne remonte.
    document.addEventListener("click", onClick, true)
    return () => {
      document.removeEventListener("click", onClick, true)
      clearTimeout(timer.current)
    }
  }, [])

  if (startedOn !== current) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-[env(safe-area-inset-top)] z-[1300] h-[3px] print:hidden"
    >
      <div className="h-full origin-left animate-nav-progress bg-primary shadow-[0_0_8px_var(--color-primary)] motion-reduce:animate-none motion-reduce:scale-x-50" />
    </div>
  )
}
