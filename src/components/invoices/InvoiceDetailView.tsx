import { getInvoiceById } from "@/app/finance-actions"
import { getCompanyInfo } from "@/app/settings-actions"
import { getCompanyLogoUrl } from "@/lib/company-logo"
import { getCompanyStampUrl } from "@/lib/company-stamp"
import { notFound } from "next/navigation"
import Link from "next/link"
import PrintButton from "@/components/PrintButton"
import InvoiceActions from "@/components/InvoiceActions"
import PaymentHistory from "@/components/invoices/PaymentHistory"
import DeleteCancelledInvoiceButton from "@/components/invoices/DeleteCancelledInvoiceButton"
import ActionButton from "@/components/billing/ActionButton"
import { rebillCancelledInvoice } from "@/app/billing-actions"
import { canRebill } from "@/lib/billing"
import { Banknote, RotateCcw } from "lucide-react"
import { PayLinkButton } from "@/components/payments/PayLinkButton"
import { isOnlinePaymentEnabled } from "@/app/online-payment-actions"
import { MOBILE_MONEY_CURRENCIES } from "@/lib/payments/pawapay"
import { cn } from "@/lib/cn"
import { Alert, Badge, ButtonLink, PageHeader } from "@/components/ui"
import { DocumentSheet, DocumentHeader, DocumentLabel, PartyBox, DocTable, DocTh, DocTd, TotalsBox, TotalRow, DocumentFooter } from "@/components/documents/Document"
import { ProformaBanner } from "@/components/documents/ProformaBanner"
import { INVOICE_STATUSES, formatMoney, isOverdue, lineAmounts, round2, taxBreakdown } from "@/lib/invoicing"

export default async function InvoiceDetailView({ id, basePath }: { id: string; basePath: string }) {
  // D'abord les paiements en ligne restés en attente : la facture affichée tient compte de ceux confirmés depuis
  const onlinePayment = await isOnlinePaymentEnabled(id)
  const [invoice, company, logoUrl, stampUrl] = await Promise.all([getInvoiceById(id), getCompanyInfo(), getCompanyLogoUrl(), getCompanyStampUrl()])

  if (!invoice || !company) notFound()

  const money = (n: number) => formatMoney(n, invoice.currency)
  const balance = round2(invoice.total - invoice.amountPaid)
  const breakdown = taxBreakdown(invoice.lines)
  // TVA désactivée et facture sans TVA : pas de colonne TVA sur le document
  const noTax = !company.taxEnabled && invoice.lines.every(l => l.taxRate === 0)
  const status = INVOICE_STATUSES[invoice.status] || { label: invoice.status, tone: 'info' as const }
  const late = isOverdue(invoice)
  // Période facturée (factures d'abonnement)
  const period = invoice.periodStart && invoice.periodEnd
    ? `du ${invoice.periodStart.toLocaleDateString('fr-FR')} au ${invoice.periodEnd.toLocaleDateString('fr-FR')}`
    : null
  const rebillable = canRebill(invoice) && period !== null && invoice.subscription?.billingMode !== 'PREPAID'
  // Lien de paiement mobile money : facture émise non réglée, en CDF ou USD, paiement en ligne activé
  const payableOnline = onlinePayment && invoice.source !== 'POS' && (invoice.status === 'SENT' || invoice.status === 'PARTIALLY_PAID')
    && balance > 0 && MOBILE_MONEY_CURRENCIES.includes(invoice.currency)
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
          {period && <> · période {period}</>}
        </>}
        back={{ href: basePath, label: 'Retour aux factures' }}
        actions={<>
          <PrintButton variant={invoice.status === 'PAID' || invoice.status === 'CANCELLED' ? 'primary' : 'outline'} />
          {payableOnline && (
            <PayLinkButton targetId={invoice.id} reference={invoice.reference} companyName={company.name}
              customerPhone={invoice.customer?.phone} amountLabel={money(balance)} />
          )}
          {invoice.source !== 'POS' && (invoice.status === 'SENT' || invoice.status === 'PARTIALLY_PAID') && (
            <ButtonLink href="#encaissement"><Banknote size={16} /> Encaisser</ButtonLink>
          )}
        </>}
      />

      {invoice.status === 'CANCELLED' && (
        <Alert tone="danger" className="mx-auto mb-6 max-w-[800px] print:hidden">
          <strong>Facture annulée{invoice.cancelledAt && <> le {invoice.cancelledAt.toLocaleDateString('fr-FR')}</>}.</strong>{' '}
          {invoice.cancelReason && <>Motif : {invoice.cancelReason}. </>}
          L&apos;écriture de vente a été contre-passée dans le journal{invoice.payments.length > 0 && ', ainsi que les encaissements'}.
          {rebillable && (
            <div className="mt-2">
              {`Cette facture couvrait la période ${period} de l'abonnement : vous pouvez la refacturer.`}
            </div>
          )}
          {invoice.source !== 'POS' && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {rebillable && (
                <ActionButton action={rebillCancelledInvoice.bind(null, invoice.id)} variant="primary" size="sm"
                  success="Période refacturée" redirectTo={`${basePath}/{id}`}
                  confirmTitle="Refacturer cette période ?" confirmLabel="Refacturer"
                  confirmText={`Une nouvelle facture sera créée pour la période ${period}, au prix actuel de l'abonnement.`}>
                  <RotateCcw size={16} /> Refacturer la période
                </ActionButton>
              )}
              <DeleteCancelledInvoiceButton invoiceId={invoice.id} invoiceReference={invoice.reference} basePath={basePath} />
            </div>
          )}
        </Alert>
      )}

      {invoice.source !== 'POS' && ['DRAFT', 'SENT', 'PARTIALLY_PAID', 'PAID'].includes(invoice.status) && (
        <InvoiceActions basePath={basePath} key={`${invoice.status}-${balance}`} invoiceId={invoice.id} invoiceReference={invoice.reference} noTax={noTax}
          period={invoice.subscriptionId ? period : null} prepaid={invoice.subscription?.billingMode === 'PREPAID'}
          status={invoice.status} total={invoice.total} balance={balance} currency={invoice.currency} />
      )}

      {/* Brouillon = proforma : présentation « Bandeau et cachet » si l'entreprise l'a choisie dans Paramètres */}
      {invoice.status === 'DRAFT' && company.proformaTemplate === 'BANNER' ? (
        <ProformaBanner
          company={{
            name: company.name, address: company.address, phone: company.phone, email: company.email, website: company.website,
            rccm: company.rccm, idNat: company.idNat, nif: company.nif,
            bankAccountName: company.bankAccountName, bankAccountNumber: company.iban, logoUrl, stampUrl,
          }}
          reference={invoice.reference}
          date={invoice.createdAt.toLocaleDateString('fr-FR')}
          dueDate={invoice.dueDate?.toLocaleDateString('fr-FR')}
          period={period}
          customer={invoice.customer ?? { name: 'Client inconnu' }}
          lines={invoice.lines.map(line => ({
            id: line.id, name: line.product.name, reference: line.product.reference, quantity: line.quantity,
            unitPrice: money(line.unitPrice), amount: money(lineAmounts(line).subtotal),
          }))}
          totals={noTax ? [] : [
            { label: 'Total HT', value: money(invoice.subtotal) },
            ...breakdown.map(b => ({ label: `TVA ${b.rate} %`, value: money(b.tax) })),
          ]}
          grandTotal={money(invoice.total)}
          notes={invoice.notes}
        />
      ) : (
      <DocumentSheet>
        <DocumentHeader
          title={invoice.status === 'DRAFT' ? 'PROFORMA' : 'FACTURE'}
          meta={<>
            {invoice.status !== 'DRAFT' && <div className="text-[1.1rem] font-semibold">N° {invoice.reference}</div>}
            <div>Date : {(invoice.issuedAt || invoice.createdAt).toLocaleDateString('fr-FR')}</div>
            {period && <div>Période facturée : {period}</div>}
            {invoice.dueDate && <div>Échéance : {invoice.dueDate.toLocaleDateString('fr-FR')}</div>}
          </>}
          stamp={invoice.status === 'PAID' ? { label: 'Payée', tone: 'success' } : invoice.status === 'CANCELLED' ? { label: 'Annulée', tone: 'danger' } : undefined}
          company={{ name: company.name, address: company.address, legal: legalIds , logoUrl }}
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
          <div className={cn("mt-8", invoice.payments.every(p => p.cancelledAt) && "print:hidden")}>
            <DocumentLabel>Paiements reçus</DocumentLabel>
            <PaymentHistory payments={invoice.payments} currency={invoice.currency}
              canCancel={invoice.source !== 'POS' && ['SENT', 'PARTIALLY_PAID', 'PAID'].includes(invoice.status)} />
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
      )}
    </div>
  )
}
