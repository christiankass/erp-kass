import { getQuoteById } from "@/app/sales-actions"
import { getCompanyInfo } from "@/app/settings-actions"
import { getCompanyLogoUrl } from "@/lib/company-logo"
import { notFound } from "next/navigation"
import PrintButton from "@/components/PrintButton"
import { ButtonLink, PageHeader } from "@/components/ui"
import { DocumentSheet, DocumentHeader, PartyBox, DocTable, DocTh, DocTd, TotalsBox, TotalRow, DocumentFooter } from "@/components/documents/Document"
import { companyTaxRate, formatMoney, invoiceTotals, lineAmounts, quoteTaxedLines, taxBreakdown } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"

export default async function QuoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const currency = await getCompanyCurrency()
  const { id } = await params
  const quote = await getQuoteById(id)
  const [company, logoUrl] = await Promise.all([getCompanyInfo(), getCompanyLogoUrl()])
  
  if (!quote || !company) notFound()

  const money = (n: number) => formatMoney(n, currency)
  // Prix du devis HT ; TVA au taux de l'entreprise, comme sur la facture qui sera créée à la conversion
  const taxRate = companyTaxRate(company)
  const taxedLines = quoteTaxedLines(quote.lines, taxRate)
  const totals = invoiceTotals(taxedLines)
  const breakdown = taxBreakdown(taxedLines).filter(t => t.rate > 0)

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
              <DocTh>Total HT</DocTh>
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
                <DocTd className="font-semibold text-slate-800">{money(lineAmounts({ ...line, taxRate }).subtotal)}</DocTd>
              </tr>
            ))}
          </tbody>
        </DocTable>

        <TotalsBox>
          <TotalRow label="Total HT" value={money(totals.subtotal)} />
          {breakdown.length === 0 && <TotalRow label="TVA" value="Non applicable" />}
          {breakdown.map(b => (
            <TotalRow key={b.rate} label={<>TVA {b.rate} % <span className="text-[0.8rem]">(base {money(b.base)})</span></>} value={money(b.tax)} />
          ))}
          <TotalRow variant="grand" label="Total TTC" value={money(totals.total)} />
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
