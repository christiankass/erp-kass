import { getQuoteById } from "@/app/sales-actions"
import { getCompanyInfo } from "@/app/settings-actions"
import { getCompanyLogoUrl } from "@/lib/company-logo"
import { notFound } from "next/navigation"
import PrintButton from "@/components/PrintButton"
import { ButtonLink, PageHeader } from "@/components/ui"
import { DocumentSheet, DocumentHeader, PartyBox, DocTable, DocTh, DocTd, TotalsBox, TotalRow, DocumentFooter } from "@/components/documents/Document"
import { formatMoney } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"

export default async function QuoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const currency = await getCompanyCurrency()
  const { id } = await params
  const quote = await getQuoteById(id)
  const [company, logoUrl] = await Promise.all([getCompanyInfo(), getCompanyLogoUrl()])
  
  if (!quote || !company) notFound()

  const money = (n: number) => formatMoney(n, currency)

  return (
    <div>
      <PageHeader
        className="print:hidden"
        title="Détails du Devis"
        subtitle="Prévisualisation et impression"
        actions={<>
          <ButtonLink href="/sales/quotes" variant="outline">Retour aux devis</ButtonLink>
          <PrintButton />
        </>}
      />

      <DocumentSheet>
        <DocumentHeader
          title="DEVIS"
          meta={<>
            <div className="text-[1.1rem] font-semibold">Réf: {quote.reference}</div>
            <div>Date: {quote.createdAt.toLocaleDateString('fr-FR')}</div>
          </>}
          company={{ name: company.name, address: company.address, legal: company.siret ? [`SIRET : ${company.siret}`] : [] , logoUrl }}
        />

        <PartyBox label="Adressé à" name={quote.customer.name} details={[quote.customer.email, quote.customer.phone]} />

        <DocTable>
          <thead>
            <tr>
              <DocTh align="left">Description</DocTh>
              <DocTh>Quantité</DocTh>
              <DocTh>Prix Unitaire</DocTh>
              <DocTh>Total</DocTh>
            </tr>
          </thead>
          <tbody>
            {quote.lines.map((line, idx) => (
              <tr key={idx}>
                <DocTd align="left" className="font-medium text-slate-800">
                  {line.product.name}
                  {line.product.reference && <span className="block text-[0.8rem] text-slate-400">{line.product.reference}</span>}
                </DocTd>
                <DocTd>{line.quantity}</DocTd>
                <DocTd>{money(line.unitPrice)}</DocTd>
                <DocTd className="font-semibold text-slate-800">{money(line.quantity * line.unitPrice)}</DocTd>
              </tr>
            ))}
          </tbody>
        </DocTable>

        <TotalsBox>
          <TotalRow label="Total HT" value={money(quote.total)} />
          {company.taxEnabled && <TotalRow label="TVA (0%)" value={money(0)} />}
          <TotalRow variant="grand" label="Total TTC" value={money(quote.total)} />
        </TotalsBox>

        <DocumentFooter className="block">
          {company.invoiceNotes ? (
            <p className="whitespace-pre-line">{company.invoiceNotes}</p>
          ) : (
            <>
              <p>Merci pour votre confiance.</p>
              <p>Devis valable 30 jours à compter de sa date d&apos;émission.</p>
            </>
          )}
        </DocumentFooter>
      </DocumentSheet>
    </div>
  )
}
