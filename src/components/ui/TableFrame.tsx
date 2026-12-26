"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"

/**
 * Cadre d'un tableau : recopie le titre de chaque colonne dans `data-label` sur ses cellules,
 * pour que le tableau s'affiche en fiches lisibles sur téléphone (voir `Table`).
 * Suit les lignes ajoutées ou retirées après coup (filtres, formulaires de lignes).
 */
export function TableFrame({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const frame = ref.current
    if (!frame) return

    const label = () => {
      const table = frame.querySelector("table")
      const headRow = table?.tHead?.rows[0]
      if (!table || !headRow) return
      // Titre de chaque colonne, en tenant compte des cellules fusionnées
      const titles: string[] = []
      for (const th of Array.from(headRow.cells)) {
        const text = (th.textContent || "").trim()
        for (let i = 0; i < th.colSpan; i++) titles.push(text)
      }
      for (const body of Array.from(table.tBodies)) {
        for (const row of Array.from(body.rows)) {
          let col = 0
          for (const cell of Array.from(row.cells)) {
            const title = cell.colSpan > 1 ? "" : titles[col] || ""
            if (title) {
              if (cell.getAttribute("data-label") !== title) cell.setAttribute("data-label", title)
            } else if (cell.hasAttribute("data-label")) {
              cell.removeAttribute("data-label")
            }
            col += cell.colSpan
          }
        }
      }
    }

    label()
    const observer = new MutationObserver(label)
    observer.observe(frame, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
