import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/cn"
import { DocumentSheet } from "./Document"

/*
 * Facture proforma, présentation « Bandeau et cachet » (Paramètres > Présentation de la facture proforma) :
 * logo et coordonnées en tête, compte bancaire, client, tableau à en-tête noir, cachet de l'entreprise
 * et pied de page noir avec les mentions légales. Tout vient des paramètres de l'entreprise.
 */

export type ProformaCompany = {
  name: string
  address?: string | null
  phone?: string | null
  email?: string | null
  website?: string | null
  rccm?: string | null
  idNat?: string | null
  nif?: string | null
  bankAccountName?: string | null
  bankAccountNumber?: string | null
  logoUrl?: string | null
  stampUrl?: string | null
}

export type ProformaLine = { id: string; name: string; reference?: string | null; quantity: number; unitPrice: string; amount: string }

export function ProformaBanner({
  company,
  reference,
  date,
  dueDate,
  period,
  customer,
  lines,
  totals,
  grandTotal,
  notes,
}: {
  company: ProformaCompany
  reference: string
  date: string
  /** Date limite de paiement, si elle est connue. */
  dueDate?: string | null
  /** Période facturée (factures d'abonnement), ex. « du 01/01/2027 au 31/01/2027 ». */
  period?: string | null
  customer: { name: string; phone?: string | null; email?: string | null }
  lines: ProformaLine[]
  /** Lignes avant le total (Total HT, TVA…), vides quand la facture est sans TVA. */
  totals: { label: ReactNode; value: string }[]
  grandTotal: string
  notes?: string | null
}) {
  const footer = [
    company.address,
    company.rccm && `RCCM : ${company.rccm}`,
    company.idNat && `Id.Nat : ${company.idNat}`,
    company.nif && `NIF : ${company.nif}`,
    company.email && `E-mail : ${company.email}`,
    company.website && `Site Web : ${company.website}`,
    company.phone && `Téléphone : ${company.phone}`,
  ].filter((l): l is string => Boolean(l))

  return (
    // Fonds noirs gardés à l'impression (sinon le navigateur les retire)
    <DocumentSheet className="flex flex-col [print-color-adjust:exact]">
      {/* En-tête : logo à gauche, coordonnées et références à droite */}
      <div className="grid items-start gap-6 @xl:grid-cols-[minmax(0,1fr)_auto] @xl:gap-10">
        <div className="min-w-0">
          {company.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={company.logoUrl} alt={`Logo ${company.name}`} className="h-28 w-auto max-w-full object-contain object-left @xl:h-36" />
          ) : (
            <div className="text-3xl leading-tight font-extrabold break-words text-ink">{company.name}</div>
          )}
        </div>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-1 text-[0.85rem] @sm:grid-cols-[auto_minmax(0,1fr)] @md:text-[0.95rem]">
          <InfoRow label="Téléphone">{company.phone}</InfoRow>
          <InfoRow label="E-mail">{company.email}</InfoRow>
          <InfoRow label="Site web">{company.website}</InfoRow>
          <InfoRow label="Adresse">{company.address?.split("\n")[0]}</InfoRow>
          <InfoRow label="N° de facture">{reference}</InfoRow>
          <InfoRow label="Date de facturation">{date}</InfoRow>
          {period && <InfoRow label="Période facturée">{period}</InfoRow>}
          {dueDate && <InfoRow label="Échéance">{dueDate}</InfoRow>}
        </dl>
      </div>

      {(company.bankAccountName || company.bankAccountNumber) && (
        <dl className="mt-8 grid grid-cols-1 gap-x-4 gap-y-1 text-[0.85rem] @sm:grid-cols-[auto_minmax(0,1fr)] @md:text-[0.95rem]">
          {company.bankAccountName && <InfoRow label="Intitulé du compte">{company.bankAccountName}</InfoRow>}
          {company.bankAccountNumber && <InfoRow label="Numéro du compte" mono>{company.bankAccountNumber}</InfoRow>}
        </dl>
      )}

      {/* Titre et client */}
      <div className="mt-8">
        <h2 className="text-xl font-extrabold tracking-wide text-black @md:text-2xl">FACTURE PROFORMA</h2>
        <div className="mt-1 text-[1.05rem] font-bold wrap-break-word text-black">{customer.name}</div>
        {customer.phone && (
          <div className="mt-3 text-[0.95rem]">
            <span className="font-semibold text-slate-500">Téléphone : </span>
            <span className="font-semibold text-black">{customer.phone}</span>
          </div>
        )}
        {customer.email && <div className="mt-1 text-[0.9rem] wrap-anywhere text-slate-600">{customer.email}</div>}
      </div>

      {/* Lignes */}
      <div className="mt-6 overflow-x-auto print:overflow-visible">
        <table className="w-full border-collapse text-[0.8rem] @md:text-[0.9rem]">
          <thead>
            <tr className="bg-black text-white">
              <Th className="text-left">Désignation</Th>
              {/* Intitulés courts sur téléphone */}
              <Th><span className="@lg:hidden">Qté</span><span className="hidden @lg:inline">Quantité</span></Th>
              <Th>Prix</Th>
              <Th><span className="@lg:hidden">Montant</span><span className="hidden @lg:inline">Montant HT</span></Th>
            </tr>
          </thead>
          <tbody>
            {lines.map(line => (
              <tr key={line.id}>
                <Td className="text-left font-semibold">
                  {line.name}
                  {line.reference && <span className="block text-[0.75rem] font-normal text-slate-500">{line.reference}</span>}
                </Td>
                <Td>{line.quantity}</Td>
                <Td className="@md:whitespace-nowrap">{line.unitPrice}</Td>
                <Td className="font-semibold @md:whitespace-nowrap">{line.amount}</Td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            {totals.map((t, i) => (
              <tr key={i}>
                <Td colSpan={3} className="text-left">{t.label}</Td>
                <Td className="@md:whitespace-nowrap">{t.value}</Td>
              </tr>
            ))}
            <tr>
              <Td colSpan={3} className="text-left text-[0.95rem] font-extrabold @md:text-[1.05rem]">TOTAL À PAYER</Td>
              <Td className="text-[0.95rem] font-extrabold @md:text-[1.05rem] @md:whitespace-nowrap">{grandTotal}</Td>
            </tr>
          </tfoot>
        </table>
      </div>

      {notes && <div className="mt-6 text-[0.9rem] whitespace-pre-line text-slate-600">{notes}</div>}

      {/* Cachet de l'entreprise */}
      {company.stampUrl && (
        <div className="mt-6 flex justify-end">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={company.stampUrl} alt={`Cachet ${company.name}`} className="h-32 w-auto max-w-[60%] object-contain @md:h-40" />
        </div>
      )}

      {/* Pied de page noir, d'un bord à l'autre de la feuille */}
      <footer
        className={cn(
          "-mx-5 mt-10 -mb-5 rounded-b-card bg-black px-5 pt-5 pb-4 text-[0.8rem] leading-relaxed text-white sm:-mx-8 sm:-mb-8 sm:px-8 md:-mx-12 md:-mb-12 md:px-12",
          "print:mx-0 print:mb-0 print:rounded-none print:px-6",
        )}
      >
        {footer.length > 0 && (
          <div className="border-b border-white/70 pb-3">
            {footer.map(l => <p key={l} className="wrap-break-word">{l}</p>)}
          </div>
        )}
        <p className="pt-4 text-center font-bold">Merci pour votre confiance !</p>
      </footer>
    </DocumentSheet>
  )
}

function InfoRow({ label, children, mono }: { label: string; children: ReactNode; mono?: boolean }) {
  if (!children) return null
  return (
    <>
      <dt className="font-semibold text-slate-500">{label} :</dt>
      <dd className={cn("min-w-0 wrap-anywhere text-black", "mb-1.5 @sm:mb-0", mono && "font-mono")}>{children}</dd>
    </>
  )
}

function Th({ className, ...props }: ComponentProps<"th">) {
  return <th className={cn("border border-black px-1.5 py-2 text-center font-bold whitespace-nowrap uppercase @md:px-2", className)} {...props} />
}

function Td({ className, ...props }: ComponentProps<"td">) {
  return <td className={cn("border border-black px-1.5 py-2 text-center text-black @md:px-2", className)} {...props} />
}
