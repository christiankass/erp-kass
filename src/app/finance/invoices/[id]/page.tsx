import { getInvoiceById } from "@/app/finance-actions"
import { getCompanyInfo } from "@/app/settings-actions"
import { notFound } from "next/navigation"
import Link from "next/link"
import PrintButton from "@/components/PrintButton"

export default async function InvoiceDetailPage({ params }: { params: { id: string } }) {
  const invoice = await getInvoiceById(params.id)
  const company = await getCompanyInfo()
  
  if (!invoice || !company) notFound()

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
          <h1 className="page-title">Détails de la Facture</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Prévisualisation et impression</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link href="/finance/invoices" className="btn">
            Retour aux factures
          </Link>
          <PrintButton />
        </div>
      </div>

      <div className="card document-container" style={{ maxWidth: '800px', margin: '0 auto', padding: '3rem', background: 'white' }}>
        
        {/* Header Document */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '3rem', borderBottom: '2px solid #f1f5f9', paddingBottom: '2rem' }}>
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
               <img src="/logo_v2.png" alt="Logo" style={{ height: '50px', objectFit: 'contain' }} />
            </div>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary-dark)', margin: 0 }}>FACTURE</h2>
            <div style={{ marginTop: '0.5rem', fontSize: '1.1rem', color: '#64748b', fontWeight: 600 }}>Réf: {invoice.reference}</div>
            <div style={{ marginTop: '0.5rem', color: '#64748b' }}>Date: {invoice.createdAt.toLocaleDateString('fr-FR')}</div>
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
            {company.siret && <p style={{ margin: '0.5rem 0 0 0', color: '#64748b', fontSize: '0.9rem' }}>SIRET : {company.siret}</p>}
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
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
              <th style={{ padding: '1rem 0', textAlign: 'left', color: '#475569', fontWeight: 600 }}>Description</th>
              <th style={{ padding: '1rem 0', textAlign: 'right', color: '#475569', fontWeight: 600 }}>Quantité</th>
              <th style={{ padding: '1rem 0', textAlign: 'right', color: '#475569', fontWeight: 600 }}>Prix Unitaire</th>
              <th style={{ padding: '1rem 0', textAlign: 'right', color: '#475569', fontWeight: 600 }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lines.map((line, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '1rem 0', fontWeight: 500, color: '#1e293b' }}>
                  {line.product.name}
                  {line.product.reference && <span style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8' }}>{line.product.reference}</span>}
                </td>
                <td style={{ padding: '1rem 0', textAlign: 'right', color: '#475569' }}>{line.quantity}</td>
                <td style={{ padding: '1rem 0', textAlign: 'right', color: '#475569' }}>{line.unitPrice.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</td>
                <td style={{ padding: '1rem 0', textAlign: 'right', fontWeight: 600, color: '#1e293b' }}>{(line.quantity * line.unitPrice).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Total */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
          <div style={{ width: '300px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', color: '#475569' }}>
              <span>Total HT</span>
              <span>{invoice.total.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', color: '#475569' }}>
              <span>TVA (0%)</span>
              <span>0,00 €</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0', borderTop: '2px solid #e2e8f0', marginTop: '0.5rem', fontWeight: 800, fontSize: '1.25rem', color: 'var(--primary-dark)' }}>
              <span>Total TTC</span>
              <span>{invoice.total.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</span>
            </div>
          </div>
        </div>

        {/* Footer Document */}
        <div style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid #f1f5f9', color: '#64748b', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between' }}>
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
