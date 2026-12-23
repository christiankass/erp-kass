import { getInvoices } from "@/app/finance-actions"
import { getCompanyInfo } from "@/app/settings-actions"
import Link from "next/link"
import { getDictionary } from "@/lib/i18n/getDictionary"
import { formatMoney, isOverdue, round2 } from "@/lib/invoicing"

// Liste des factures, partagée par Finance (/finance/invoices) et Facturation (/billing/invoices)
export default async function InvoiceListView({ basePath, status }: { basePath: string; status?: string }) {
  const [allInvoices, company, { dict }] = await Promise.all([getInvoices(), getCompanyInfo(), getDictionary()])
  const currency = company?.currency || 'CDF'

  const statusMap: Record<string, { label: string; badge: string }> = {
    DRAFT:          { label: dict.finance.statusDraft, badge: 'badge-warning' },
    SENT:           { label: dict.finance.statusSent, badge: 'badge-info' },
    PARTIALLY_PAID: { label: dict.finance.statusPartiallyPaid, badge: 'badge-warning' },
    PAID:           { label: dict.finance.statusPaid, badge: 'badge-success' },
    CANCELLED:      { label: dict.finance.statusCancelled, badge: 'badge-danger' },
  }

  const filters = [
    { key: '', label: dict.finance.filterAll },
    { key: 'DRAFT', label: dict.finance.statusDraft },
    { key: 'SENT', label: dict.finance.statusSent },
    { key: 'PARTIALLY_PAID', label: dict.finance.statusPartiallyPaid },
    { key: 'OVERDUE', label: dict.finance.statusOverdue },
    { key: 'PAID', label: dict.finance.statusPaid },
    { key: 'CANCELLED', label: dict.finance.statusCancelled },
  ]

  const invoices = allInvoices.filter(inv =>
    !status ? true : status === 'OVERDUE' ? isOverdue(inv) : inv.status === status
  )

  const open = allInvoices.filter(inv => inv.status === 'SENT' || inv.status === 'PARTIALLY_PAID')
  const toCollect = round2(open.reduce((sum, inv) => sum + inv.total - inv.amountPaid, 0))
  const overdue = round2(open.filter(isOverdue).reduce((sum, inv) => sum + inv.total - inv.amountPaid, 0))
  const drafts = allInvoices.filter(inv => inv.status === 'DRAFT').length

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.finance.invoicesTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.finance.invoicesSubtitle}</p>
        </div>
        <Link href={`${basePath}/new`} className="btn btn-primary">
          + {dict.finance.newInvoice}
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{dict.finance.toCollect}</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{formatMoney(toCollect, currency)}</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{dict.finance.overdueAmount}</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: overdue > 0 ? '#b91c1c' : undefined }}>{formatMoney(overdue, currency)}</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{dict.finance.draftsCount}</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{drafts}</div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          {filters.map(f => (
            <Link
              key={f.key}
              href={f.key ? `${basePath}?status=${f.key}` : basePath}
              className={(status || '') === f.key ? 'btn btn-primary' : 'btn'}
              style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}
            >
              {f.label}
            </Link>
          ))}
        </div>

        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', fontWeight: 700 }}>{dict.finance.history} ({invoices.length})</h2>
        <div className="erp-table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>{dict.sales.tableRef}</th>
                <th>{dict.sales.tableClient}</th>
                <th>{dict.finance.tableIssued}</th>
                <th>{dict.finance.tableDue}</th>
                <th>{dict.sales.tableAmount}</th>
                <th>{dict.finance.tableBalance}</th>
                <th>{dict.sales.tableStatus}</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map(invoice => {
                const s = statusMap[invoice.status] || { label: invoice.status, badge: 'badge-info' }
                const late = isOverdue(invoice)
                const balance = round2(invoice.total - invoice.amountPaid)
                return (
                  <tr key={invoice.id}>
                    <td style={{ fontWeight: 700 }}>
                      <Link href={`${basePath}/${invoice.id}`} style={{ color: 'var(--primary-color)', textDecoration: 'none' }}>
                        {invoice.status === 'DRAFT' ? dict.finance.statusDraft : invoice.reference}
                      </Link>
                    </td>
                    <td>{invoice.customer?.name || (invoice.source === 'POS' ? 'Vente Comptoir (POS)' : 'Client inconnu')}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{(invoice.issuedAt || invoice.createdAt).toLocaleDateString('fr-FR')}</td>
                    <td style={{ fontSize: '0.85rem', color: late ? '#b91c1c' : 'var(--text-secondary)', fontWeight: late ? 700 : undefined }}>
                      {invoice.dueDate ? invoice.dueDate.toLocaleDateString('fr-FR') : '—'}
                    </td>
                    <td style={{ fontWeight: 600 }}>{formatMoney(invoice.total, invoice.currency)}</td>
                    <td>{invoice.status === 'CANCELLED' || invoice.status === 'DRAFT' ? '—' : formatMoney(balance, invoice.currency)}</td>
                    <td>
                      <span className={`badge ${s.badge}`}>{s.label}</span>
                      {late && <span className="badge badge-danger" style={{ marginLeft: '0.35rem' }}>{dict.finance.statusOverdue}</span>}
                    </td>
                  </tr>
                )
              })}
              {invoices.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>{dict.finance.noInvoices}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
