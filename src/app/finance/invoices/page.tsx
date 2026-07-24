import { getInvoices, updateInvoiceStatus, markInvoiceAsPaid } from "@/app/finance-actions"
import Link from "next/link"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function InvoicesPage() {
  const invoices = await getInvoices()
  const { dict } = await getDictionary()

  const statusMap: Record<string, { label: string; badge: string }> = {
    DRAFT:     { label: dict.finance.statusDraft, badge: 'badge-warning' },
    SENT:      { label: dict.finance.statusSent,   badge: 'badge-info' },
    PAID:      { label: dict.finance.statusPaid,     badge: 'badge-success' },
    CANCELLED: { label: dict.finance.statusCancelled,   badge: 'badge-danger' },
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.finance.invoicesTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.finance.invoicesSubtitle}</p>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', fontWeight: 700 }}>{dict.finance.history} ({invoices.length})</h2>
        <div className="erp-table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>{dict.sales.tableRef}</th>
                <th>{dict.sales.tableClient}</th>
                <th>{dict.sales.tableAmount}</th>
                <th>{dict.sales.tableStatus}</th>
                <th>{dict.sales.tableDate}</th>
                <th>{dict.sales.tableActions}</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(invoice => {
                const s = statusMap[invoice.status] || { label: invoice.status, badge: 'badge-info' }
                return (
                  <tr key={invoice.id}>
                    <td style={{ fontWeight: 700 }}>
                      <Link href={`/finance/invoices/${invoice.id}`} style={{ color: 'var(--primary-color)', textDecoration: 'none' }}>
                        {invoice.reference}
                      </Link>
                    </td>
                    <td>{invoice.customer?.name || (invoice.source === 'POS' ? 'Vente Comptoir (POS)' : 'Client inconnu')}</td>
                    <td style={{ fontWeight: 600 }}>{invoice.total.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</td>
                    <td>
                      <span className={`badge ${s.badge}`}>
                        {s.label}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{invoice.createdAt.toLocaleDateString('fr-FR')}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {invoice.status === 'DRAFT' && (
                          <form action={async () => { "use server"; await updateInvoiceStatus(invoice.id, 'SENT'); }}>
                            <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}>{dict.sales.btnSend}</button>
                          </form>
                        )}
                        {invoice.status === 'SENT' && (
                          <form action={async () => { "use server"; await markInvoiceAsPaid(invoice.id, 'BANK'); }}>
                            <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', background: '#dcfce7', color: '#166534' }}>{dict.finance.btnMarkPaid}</button>
                          </form>
                        )}
                        {(invoice.status === 'DRAFT' || invoice.status === 'SENT') && (
                          <form action={async () => { "use server"; await updateInvoiceStatus(invoice.id, 'CANCELLED'); }}>
                            <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', background: '#fee2e2', color: '#991b1b' }}>{dict.finance.btnCancel}</button>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {invoices.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>{dict.finance.noInvoices}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
