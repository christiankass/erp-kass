import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/cn"

/*
 * Blocs d'un document imprimable (facture, devis…) : la « feuille » blanche,
 * son en-tête, l'encadré du destinataire, le tableau des lignes, les totaux
 * et le pied de page. À l'impression, seule la feuille reste (print:…).
 */

export function DocumentSheet({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "@container mx-auto max-w-[800px] rounded-card border border-line/80 bg-white p-5 shadow-card sm:p-8 md:p-12",
        "print:m-0 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none",
        className,
      )}
      {...props}
    />
  )
}

export function DocumentHeader({
  title,
  meta,
  stamp,
  company,
}: {
  title: ReactNode
  meta?: ReactNode
  stamp?: { label: string; tone: "success" | "danger" }
  /** logoUrl : logo envoyé par l'entreprise dans Paramètres ; sans logo, son nom en tient lieu. */
  company: { name: string; address?: string | null; legal?: string[]; logoUrl?: string | null }
}) {
  return (
    <div className="mb-8 grid items-start gap-6 border-b-2 border-slate-100 pb-8 @xl:grid-cols-[minmax(0,1fr)_auto] @xl:gap-8 md:mb-12">
      <div className="min-w-0">
        {company.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={company.logoUrl} alt={`Logo ${company.name}`} className="mb-6 h-16 w-auto max-w-[240px] object-contain object-left" />
        ) : (
          <div className="mb-6 text-2xl leading-tight font-extrabold break-words text-ink">{company.name}</div>
        )}
        <h2 className="text-2xl leading-tight font-extrabold wrap-break-word text-primary-dark @md:text-3xl @3xl:text-[2.5rem]">{title}</h2>
        {meta && <div className="mt-2 flex flex-col gap-1 text-slate-500">{meta}</div>}
        {stamp && (
          <div
            className={cn(
              "mt-4 inline-block -rotate-5 rounded border-2 px-3 py-1 font-extrabold tracking-[1px] uppercase",
              stamp.tone === "success" ? "border-green-800 text-green-800" : "border-red-800 text-red-800",
            )}
          >
            {stamp.label}
          </div>
        )}
      </div>
      <div className="@xl:max-w-[260px] @xl:text-right">
        {/* Sans logo, le nom est déjà en tête à gauche */}
        {company.logoUrl && <h3 className="mb-2 text-[1.2rem] font-bold text-slate-700">{company.name.toUpperCase()}</h3>}
        {company.address ? (
          <p className="text-[0.9rem] whitespace-pre-line text-slate-500">{company.address}</p>
        ) : (
          <p className="text-[0.9rem] text-slate-400 italic">Adresse non renseignée</p>
        )}
        {company.legal?.map(l => <p key={l} className="mt-1 text-[0.85rem] text-slate-500">{l}</p>)}
      </div>
    </div>
  )
}

export function DocumentLabel({ children }: { children: ReactNode }) {
  return <div className="mb-2 text-[0.85rem] font-bold text-slate-500 uppercase">{children}</div>
}

/** Encadré « Facturé à / Adressé à ». */
export function PartyBox({ label, name, details = [] }: { label: string; name: ReactNode; details?: (string | null | undefined)[] }) {
  return (
    <div className="mb-8 rounded-lg bg-slate-50 p-6 md:mb-12">
      <DocumentLabel>{label}</DocumentLabel>
      <h3 className="text-[1.2rem] font-bold text-slate-800">{name}</h3>
      {details.filter(Boolean).map(d => <div key={d} className="mt-1 wrap-anywhere text-slate-600">{d}</div>)}
    </div>
  )
}

/** Tableau des lignes du document : texte resserré sur téléphone, défilement horizontal en dernier recours. */
export function DocTable({ className, ...props }: ComponentProps<"table">) {
  return (
    <div className="overflow-x-auto">
      <table className={cn("mb-8 w-full border-collapse text-[0.8rem] sm:text-base", className)} {...props} />
    </div>
  )
}

export function DocTh({ className, align = "right", ...props }: ComponentProps<"th"> & { align?: "left" | "right" }) {
  return (
    <th
      className={cn(
        "border-b-2 border-line px-1.5 py-3 font-semibold whitespace-nowrap text-slate-600 first:pl-0 last:pr-0 sm:px-2 sm:py-4",
        align === "left" ? "text-left" : "text-right",
        className,
      )}
      {...props}
    />
  )
}

export function DocTd({ className, align = "right", ...props }: ComponentProps<"td"> & { align?: "left" | "right" }) {
  return (
    <td
      className={cn(
        "border-b border-slate-100 px-1.5 py-3 text-slate-600 first:pl-0 last:pr-0 sm:px-2 sm:py-4",
        align === "left" ? "text-left" : "text-right whitespace-nowrap",
        className,
      )}
      {...props}
    />
  )
}

/** Bloc des totaux, aligné à droite. */
export function TotalsBox({ children }: { children: ReactNode }) {
  return (
    <div className="mt-8 flex justify-end">
      <div className="w-full max-w-[320px]">{children}</div>
    </div>
  )
}

export function TotalRow({ label, value, variant = "normal" }: { label: ReactNode; value: ReactNode; variant?: "normal" | "grand" | "paid" | "strong" }) {
  return (
    <div
      className={cn(
        "flex justify-between gap-4 py-2",
        variant === "normal" && "text-slate-600",
        variant === "grand" && "mt-2 border-t-2 border-line py-4 text-xl font-extrabold text-primary-dark",
        variant === "paid" && "py-1.5 text-green-800",
        variant === "strong" && "font-bold text-slate-800",
      )}
    >
      <span>{label}</span>
      <span className="whitespace-nowrap">{value}</span>
    </div>
  )
}

export function DocumentFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mt-12 flex flex-wrap justify-between gap-8 border-t border-slate-100 pt-8 text-[0.85rem] text-slate-500 md:mt-16", className)}
      {...props}
    />
  )
}
