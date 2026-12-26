import Link from "next/link"
import type { ReactNode } from "react"
import { cn } from "@/lib/cn"

/*
 * Habillage des pages publiques secondaires (À propos, Partenaires, Carrières,
 * Confidentialité) : barre du haut, bandeau titre, contenu et pied de page.
 */

export function PublicShell({
  title,
  subtitle,
  hero = "dark",
  width = "wide",
  children,
}: {
  title: ReactNode
  subtitle?: ReactNode
  /** dark : dégradé nuit ; slate : dégradé ardoise ; indigo : nuit vers indigo ; light : fond clair */
  hero?: "dark" | "slate" | "indigo" | "light"
  /** wide : 1000 px ; narrow : 800 px */
  width?: "wide" | "narrow"
  children: ReactNode
}) {
  return (
    <div className="min-h-screen bg-white text-slate-700">
      <header className="sticky top-0 z-[100] flex items-center justify-between gap-4 border-b border-slate-200/50 bg-white/90 px-[5%] py-5 backdrop-blur-md">
        <Link href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo_v2.png" alt="kassOne Logo" width={140} height={45} className="h-[45px] w-[140px] object-contain" />
        </Link>
        <Link href="/" className="text-[0.95rem] font-semibold text-slate-900 hover:text-indigo-600">
          Retour à l&apos;accueil
        </Link>
      </header>

      <PublicHero title={title} subtitle={subtitle} variant={hero} />

      <main className={cn("mx-auto px-[5%]", width === "wide" ? "max-w-[1000px] py-16 md:py-20" : "max-w-[800px] py-14 md:py-20")}>
        {children}
      </main>

      <PublicFooter />
    </div>
  )
}

function PublicHero({ title, subtitle, variant }: { title: ReactNode; subtitle?: ReactNode; variant: "dark" | "slate" | "indigo" | "light" }) {
  if (variant === "light") {
    return (
      <div className="border-b border-slate-200 bg-slate-50 px-[5%] pt-16 pb-12 text-center text-slate-900 md:pt-20 md:pb-[60px]">
        <h1 className="mb-4 text-[clamp(2rem,4vw,3rem)] font-extrabold tracking-[-0.02em]">{title}</h1>
        {subtitle && <p className="mx-auto max-w-[700px] text-[1.1rem] text-slate-500">{subtitle}</p>}
      </div>
    )
  }
  return (
    <div
      className={cn(
        "relative overflow-hidden px-[5%] pt-20 pb-16 text-center text-white md:pt-[100px] md:pb-20",
        variant === "dark" && "bg-linear-135 from-slate-950 to-slate-900",
        variant === "slate" && "bg-linear-135 from-slate-800 to-slate-700",
        variant === "indigo" && "bg-linear-135 from-slate-900 to-indigo-950",
      )}
    >
      {variant === "dark" && (
        <div aria-hidden className="pointer-events-none absolute -inset-1/2 bg-[radial-gradient(circle_at_center,rgb(79_70_229/0.15)_0%,transparent_50%)]" />
      )}
      <h1 className="relative mb-5 text-[clamp(2.5rem,5vw,4rem)] font-extrabold tracking-[-0.02em]">{title}</h1>
      {subtitle && <p className="relative mx-auto max-w-[700px] text-[1.2rem] leading-relaxed text-slate-300">{subtitle}</p>}
    </div>
  )
}

const footerColumns = [
  { title: "Solution", links: [["/#modules", "Modules"], ["/#tarifs", "Tarifs"]] },
  { title: "Entreprise", links: [["/about", "À propos"], ["/partners", "Partenaires"], ["/careers", "Carrières"]] },
  { title: "Support", links: [["/#contact", "Contact"], ["/documentation", "Documentation"], ["/privacy", "Confidentialité"]] },
]

function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 px-[5%] pt-16 pb-10 md:pt-20">
      <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-10">
        <div className="col-span-full max-w-[300px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo_v2.png" alt="kassOne Logo" width={140} height={45} className="mb-5 h-[45px] w-[140px] object-contain" />
          <p className="text-[0.95rem] text-slate-500">La plateforme de gestion tout-en-un conçue pour accompagner la transformation numérique des entreprises.</p>
        </div>
        {footerColumns.map(col => (
          <div key={col.title}>
            <h4 className="mb-5 text-[1.1rem] font-bold text-slate-900">{col.title}</h4>
            {col.links.map(([href, label]) => (
              <Link key={href} href={href} className="mb-3 block text-slate-500 transition-colors hover:text-indigo-600">{label}</Link>
            ))}
          </div>
        ))}
      </div>
    </footer>
  )
}

/** Bouton dégradé indigo → cyan des pages publiques. */
export const publicButton =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-linear-135 from-indigo-600 to-cyan-500 font-semibold text-white no-underline shadow-[0_4px_15px_rgb(79_70_229/0.3)] transition-all hover:-translate-y-0.5 hover:text-white hover:shadow-[0_8px_25px_rgb(79_70_229/0.45)]"
