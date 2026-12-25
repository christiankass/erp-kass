import { getInvoiceById } from "@/app/finance-actions"
import { getCompanyInfo } from "@/app/settings-actions"
import { notFound } from "next/navigation"
import Link from "next/link"
import PrintButton from "@/components/PrintButton"
import InvoiceActions from "@/components/InvoiceActions"
import { Badge, ButtonLink, PageHeader } from "@/components/ui"
import { DocumentSheet, DocumentHeader, DocumentLabel, PartyBox, DocTable, DocTh, DocTd, TotalsBox, TotalRow, DocumentFooter } from "@/components/documents/Document"
import { INVOICE_STATUSES, PAYMENT_METHODS, formatMoney, isOverdue, lineAmounts, round2, taxBreakdown } from "@/lib/invoicing"

export default async function InvoiceDetailView({ id, basePath }: { id: string; basePath: string }) {
  const [invoice, company] = await Promise.all([getInvoiceById(id), getCompanyInfo()])

  if (!invoice || !company) notFound()

  const money = (n: number) => formatMoney(n, invoice.currency)
  const balance = round2(invoice.total - invoice.amountPaid)
  const breakdown = taxBreakdown(invoice.lines)
  // TVA désactivée et facture sans TVA : pas de colonne TVA sur le document
  const noTax = !company.taxEnabled && invoice.lines.every(l => l.taxRate === 0)
  const status = INVOICE_STATUSES[invoice.status] || { label: invoice.status, tone: 'info' as const }
  const late = isOverdue(invoice)
  const legalIds = [
    company.rccm && `RCCM : ${company.rccm}`,
    company.idNat && `Id. Nat. : ${company.idNat}`,
    company.nif && `NIF : ${company.nif}`,
    company.siret && `N° : ${company.siret}`,
  ].filter((l): l is string => Boolean(l))

  return (
    <div>
      <PageHeader
        className="print:hidden"
        title={
          <span className="inline-flex flex-wrap items-center gap-2">
            {invoice.status === 'DRAFT' ? 'Brouillon de facture' : `Facture ${invoice.reference}`}
            <Badge tone={status.tone} className="text-[0.8rem]">{status.label}</Badge>
            {late && <Badge tone="danger" className="text-[0.8rem]">En retard</Badge>}
          </span>
        }
        subtitle={<>
          Prévisualisation et impression
          {invoice.quotation && <> · issue du devis <Link href={`/sales/quotes/${invoice.quotation.id}`}>{invoice.quotation.reference}</Link></>}
          {invoice.subscription && <> · abonnement <Link href={`/billing/subscriptions/${invoice.subscription.id}`}>{invoice.subscription.reference}</Link></>}
          {invoice.periodStart && invoice.periodEnd && <> · période du {invoice.periodStart.toLocaleDateString('fr-FR')} au {invoice.periodEnd.toLocaleDateString('fr-FR')}</>}
        </>}
        actions={<>
          <ButtonLink href={basePath} variant="outline">Retour aux factures</ButtonLink>
          {invoice.source !== 'POS' && (invoice.status === 'SENT' || invoice.status === 'PARTIALLY_PAID') && (
            <ButtonLink href="#encaissement">Encaisser</ButtonLink>
          )}
          <PrintButton />
        </>}
      />

      {invoice.source !== 'POS' && ['DRAFT', 'SENT', 'PARTIALLY_PAID'].includes(invoice.status) && (
        <InvoiceActions basePath={basePath} key={`${invoice.status}-${balance}`} invoiceId={invoice.id} status={invoice.status} total={invoice.total} balance={balance} currency={invoice.currency} />
      )}

      <DocumentSheet>
        <DocumentHeader
          title={invoice.status === 'DRAFT' ? 'PROFORMA' : 'FACTURE'}
          meta={<>
            {invoice.status !== 'DRAFT' && <div className="text-[1.1rem] font-semibold">N° {invoice.reference}</div>}
            <div>Date : {(invoice.issuedAt || invoice.createdAt).toLocaleDateString('fr-FR')}</div>
            {invoice.dueDate && <div>Échéance : {invoice.dueDate.toLocaleDateString('fr-FR')}</div>}
          </>}
          stamp={invoice.status === 'PAID' ? { label: 'Acquittée', tone: 'success' } : invoice.status === 'CANCELLED' ? { label: 'Annulée', tone: 'danger' } : undefined}
          company={{ name: company.name, address: company.address, legal: legalIds }}
        />

        <PartyBox
          label="Facturé à"
          name={invoice.customer ? invoice.customer.name : invoice.source === 'POS' ? 'Vente Comptoir (POS)' : 'Client inconnu'}
          details={invoice.customer ? [invoice.customer.email, invoice.customer.phone] : []}
        />

        <DocTable>
          <thead>
            <tr>
              <DocTh align="left">Description</DocTh>
              <DocTh>Qté</DocTh>
              <DocTh>{noTax ? "P.U." : "P.U. HT"}</DocTh>
              {!noTax && <DocTh>TVA</DocTh>}
              <DocTh>{noTax ? "Montant" : "Total HT"}</DocTh>
            </tr>
          </thead>
          <tbody>
            {invoice.lines.map((line) => (
              <tr key={line.id}>
                <DocTd align="left" className="font-medium text-slate-800">
                  {line.product.name}
                  {line.product.reference && <span className="block text-[0.8rem] text-slate-400">{line.product.reference}</span>}
                </DocTd>
                <DocTd>{line.quantity}</DocTd>
                <DocTd>{money(line.unitPrice)}</DocTd>
                {!noTax && <DocTd>{line.taxRate} %</DocTd>}
                <DocTd className="font-semibold text-slate-800">{money(lineAmounts(line).subtotal)}</DocTd>
              </tr>
            ))}
          </tbody>
        </DocTable>

        <TotalsBox>
          {!noTax && <TotalRow label="Total HT" value={money(invoice.subtotal)} />}
          {noTax && <TotalRow label="TVA" value="Non applicable" />}
          {!noTax && breakdown.map(b => (
            <TotalRow key={b.rate} label={<>TVA {b.rate} % <span className="text-[0.8rem]">(base {money(b.base)})</span></>} value={money(b.tax)} />
          ))}
          <TotalRow variant="grand" label={noTax ? "Total" : "Total TTC"} value={money(invoice.total)} />
          {invoice.amountPaid > 0 && (
            <>
              <TotalRow variant="paid" label="Déjà payé" value={`− ${money(invoice.amountPaid)}`} />
              <TotalRow variant="strong" label="Reste à payer" value={money(balance)} />
            </>
          )}
        </TotalsBox>

        {invoice.payments.length > 0 && (
          <div className="mt-8">
            <DocumentLabel>Paiements reçus</DocumentLabel>
            <table className="w-full border-collapse text-[0.9rem]">
              <tbody>
                {invoice.payments.map(p => (
                  <tr key={p.id} className="border-b border-slate-100">
                    <td className="py-2 pr-2 whitespace-nowrap text-slate-600">{p.date.toLocaleDateString('fr-FR')}</td>
                    <td className="px-2 py-2 text-slate-600">{PAYMENT_METHODS[p.method] || p.method}{p.reference && ` · ${p.reference}`}</td>
                    <td className="py-2 pl-2 text-right font-semibold whitespace-nowrap">{money(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {invoice.notes && <div className="mt-8 whitespace-pre-line text-slate-600">{invoice.notes}</div>}

        <DocumentFooter>
          <div>
            <strong>Coordonnées bancaires pour le règlement :</strong>
            {company.iban ? (
              <span className="mt-2 block font-mono text-[0.9rem]">{company.iban}</span>
            ) : (
              <span className="block italic">Non renseignées</span>
            )}
          </div>
          <div className="whitespace-pre-line sm:text-right">
            {company.invoiceNotes || "Paiement exigible à réception de la facture.\nEscompte pour paiement anticipé : néant."}
          </div>
        </DocumentFooter>
      </DocumentSheet>
    </div>
  )
}
