import { getInvoiceById } from "@/app/finance-actions"
import { getCompanyInfo } from "@/app/settings-actions"
import { notFound } from "next/navigation"
import Link from "next/link"
import PrintButton from "@/components/PrintButton"
import InvoiceActions from "@/components/InvoiceActions"
import { INVOICE_STATUSES, PAYMENT_METHODS, formatMoney, isOverdue, lineAmounts, round2, taxBreakdown } from "@/lib/invoicing"

export default async function InvoiceDetailView({ id, basePath }: { id: string; basePath: string }) {
  const [invoice, company] = await Promise.all([getInvoiceById(id), getCompanyInfo()])

  if (!invoice || !company) notFound()

  const money = (n: number) => formatMoney(n, invoice.currency)
  const balance = round2(invoice.total - invoice.amountPaid)
  const breakdown = taxBreakdown(invoice.lines)
  const status = INVOICE_STATUSES[invoice.status] || { label: invoice.status, badge: 'badge-info' }
  const late = isOverdue(invoice)
  const legalIds = [
    company.rccm && `RCCM : ${company.rccm}`,
    company.idNat && `Id. Nat. : ${company.idNat}`,
    company.nif && `NIF : ${company.nif}`,
    company.siret && `N° : ${company.siret}`,
  ].filter(Boolean)

  return (
    <div>
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { background: white; color: black; }
          .document-container { box-shadow: none !important; margin: 0 !important; padding: 0 !important; }
        }
      `}} />

      <div className="page-header no-print">
        <div>
          <h1 className="page-title">
            {invoice.status === 'DRAFT' ? 'Brouillon de facture' : `Facture ${invoice.reference}`}{' '}
            <span className={`badge ${status.badge}`} style={{ fontSize: '0.8rem', verticalAlign: 'middle' }}>{status.label}</span>
            {late && <span className="badge badge-danger" style={{ fontSize: '0.8rem', verticalAlign: 'middle', marginLeft: '0.35rem' }}>En retard</span>}
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Prévisualisation et impression
            {invoice.quotation && <> · issue du devis <Link href={`/sales/quotes/${invoice.quotation.id}`}>{invoice.quotation.reference}</Link></>}
            {invoice.subscription && <> · abonnement <Link href={`/billing/subscriptions/${invoice.subscription.id}`}>{invoice.subscription.reference}</Link></>}
            {invoice.periodStart && invoice.periodEnd && <> · période du {invoice.periodStart.toLocaleDateString('fr-FR')} au {invoice.periodEnd.toLocaleDateString('fr-FR')}</>}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link href={basePath} className="btn">
            Retour aux factures
          </Link>
          <PrintButton />
        </div>
      </div>

      {invoice.source !== 'POS' && ['DRAFT', 'SENT', 'PARTIALLY_PAID'].includes(invoice.status) && (
        <InvoiceActions basePath={basePath} key={`${invoice.status}-${balance}`} invoiceId={invoice.id} status={invoice.status} balance={balance} currency={invoice.currency} />
      )}

      <div className="card document-container" style={{ maxWidth: '800px', margin: '0 auto', padding: '3rem', background: 'white' }}>

        {/* Header Document */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '2rem', flexWrap: 'wrap', marginBottom: '3rem', borderBottom: '2px solid #f1f5f9', paddingBottom: '2rem' }}>
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
               {/* eslint-disable-next-line @next/next/no-img-element */}
               <img src="/logo_v2.png" alt="Logo" style={{ height: '50px', objectFit: 'contain' }} />
            </div>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary-dark)', margin: 0 }}>
              {invoice.status === 'DRAFT' ? 'PROFORMA' : 'FACTURE'}
            </h2>
            {invoice.status !== 'DRAFT' && (
              <div style={{ marginTop: '0.5rem', fontSize: '1.1rem', color: '#64748b', fontWeight: 600 }}>N° {invoice.reference}</div>
            )}
            <div style={{ marginTop: '0.5rem', color: '#64748b' }}>Date : {(invoice.issuedAt || invoice.createdAt).toLocaleDateString('fr-FR')}</div>
            {invoice.dueDate && <div style={{ marginTop: '0.25rem', color: '#64748b' }}>Échéance : {invoice.dueDate.toLocaleDateString('fr-FR')}</div>}
            {invoice.status === 'PAID' && (
              <div style={{ display: 'inline-block', marginTop: '1rem', padding: '0.25rem 0.75rem', border: '2px solid #166534', color: '#166534', fontWeight: 800, borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '1px', transform: 'rotate(-5deg)' }}>
                Acquittée
              </div>
            )}
            {invoice.status === 'CANCELLED' && (
              <div style={{ display: 'inline-block', marginTop: '1rem', padding: '0.25rem 0.75rem', border: '2px solid #991b1b', color: '#991b1b', fontWeight: 800, borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '1px', transform: 'rotate(-5deg)' }}>
                Annulée
              </div>
            )}
          </div>
          <div style={{ textAlign: 'right' }}>
            <h3 style={{ fontSize: '1.2rem', margin: '0 0 0.5rem 0', color: '#334155' }}>{company.name.toUpperCase()}</h3>
            {company.address ? (
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', whiteSpace: 'pre-line' }}>{company.address}</p>
            ) : (
              <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem', fontStyle: 'italic' }}>Adresse non renseignée</p>
            )}
            {legalIds.map(l => <p key={l as string} style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>{l}</p>)}
          </div>
        </div>

        {/* Info Client */}
        <div style={{ marginBottom: '3rem', padding: '1.5rem', background: '#f8fafc', borderRadius: '8px' }}>
          <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 700, marginBottom: '0.5rem' }}>Facturé à</div>
          {invoice.customer ? (
            <>
              <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#1e293b' }}>{invoice.customer.name}</h3>
              {invoice.customer.email && <div style={{ marginTop: '0.25rem', color: '#475569' }}>{invoice.customer.email}</div>}
              {invoice.customer.phone && <div style={{ marginTop: '0.25rem', color: '#475569' }}>{invoice.customer.phone}</div>}
            </>
          ) : (
            <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#1e293b' }}>
              {invoice.source === 'POS' ? 'Vente Comptoir (POS)' : 'Client inconnu'}
            </h3>
          )}
        </div>

        {/* Lignes */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                <th style={{ padding: '1rem 0', textAlign: 'left', color: '#475569', fontWeight: 600 }}>Description</th>
                <th style={{ padding: '1rem 0.5rem', textAlign: 'right', color: '#475569', fontWeight: 600 }}>Qté</th>
                <th style={{ padding: '1rem 0.5rem', textAlign: 'right', color: '#475569', fontWeight: 600 }}>P.U. HT</th>
                <th style={{ padding: '1rem 0.5rem', textAlign: 'right', color: '#475569', fontWeight: 600 }}>TVA</th>
                <th style={{ padding: '1rem 0', textAlign: 'right', color: '#475569', fontWeight: 600 }}>Total HT</th>
              </tr>
            </thead>
            <tbody>
              {invoice.lines.map((line) => (
                <tr key={line.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '1rem 0', fontWeight: 500, color: '#1e293b' }}>
                    {line.product.name}
                    {line.product.reference && <span style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8' }}>{line.product.reference}</span>}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'right', color: '#475569' }}>{line.quantity}</td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'right', color: '#475569' }}>{money(line.unitPrice)}</td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'right', color: '#475569' }}>{line.taxRate} %</td>
                  <td style={{ padding: '1rem 0', textAlign: 'right', fontWeight: 600, color: '#1e293b' }}>{money(lineAmounts(line).subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totaux */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
          <div style={{ width: '320px', maxWidth: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', color: '#475569' }}>
              <span>Total HT</span>
              <span>{money(invoice.subtotal)}</span>
            </div>
            {breakdown.map(b => (
              <div key={b.rate} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', color: '#475569' }}>
                <span>TVA {b.rate} % <span style={{ fontSize: '0.8rem' }}>(base {money(b.base)})</span></span>
                <span>{money(b.tax)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0', borderTop: '2px solid #e2e8f0', marginTop: '0.5rem', fontWeight: 800, fontSize: '1.25rem', color: 'var(--primary-dark)' }}>
              <span>Total TTC</span>
              <span>{money(invoice.total)}</span>
            </div>
            {invoice.amountPaid > 0 && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', color: '#166534' }}>
                  <span>Déjà payé</span>
                  <span>− {money(invoice.amountPaid)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', fontWeight: 700, color: '#1e293b' }}>
                  <span>Reste à payer</span>
                  <span>{money(balance)}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Paiements reçus */}
        {invoice.payments.length > 0 && (
          <div style={{ marginTop: '2rem' }}>
            <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 700, marginBottom: '0.5rem' }}>Paiements reçus</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <tbody>
                {invoice.payments.map(p => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.5rem 0', color: '#475569' }}>{p.date.toLocaleDateString('fr-FR')}</td>
                    <td style={{ padding: '0.5rem 0', color: '#475569' }}>{PAYMENT_METHODS[p.method] || p.method}{p.reference && ` · ${p.reference}`}</td>
                    <td style={{ padding: '0.5rem 0', textAlign: 'right', fontWeight: 600 }}>{money(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {invoice.notes && (
          <div style={{ marginTop: '2rem', color: '#475569', whiteSpace: 'pre-line' }}>{invoice.notes}</div>
        )}

        {/* Footer Document */}
        <div style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid #f1f5f9', color: '#64748b', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', gap: '2rem', flexWrap: 'wrap' }}>
          <div>
            <strong>Coordonnées bancaires pour le règlement :</strong><br/>
            {company.iban ? (
              <span style={{ fontFamily: 'monospace', fontSize: '0.9rem', display: 'block', marginTop: '0.5rem' }}>{company.iban}</span>
            ) : (
              <span style={{ fontStyle: 'italic' }}>Non renseignées</span>
            )}
          </div>
          <div style={{ textAlign: 'right', whiteSpace: 'pre-line' }}>
            {company.invoiceNotes || "Paiement exigible à réception de la facture.\nEscompte pour paiement anticipé : néant."}
          </div>
        </div>
      </div>
    </div>
  )
}
