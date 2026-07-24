import { getQuotes, updateQuoteStatus, convertQuoteToInvoice } from "@/app/sales-actions"
import Link from "next/link"
import { redirect } from "next/navigation"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function QuotesPage() {
  const quotes = await getQuotes()
  const { dict } = await getDictionary()

  const statusMap: Record<string, { label: string; badge: string }> = {
    DRAFT:    { label: dict.finance.statusDraft, badge: 'badge-warning' },
    SENT:     { label: dict.finance.statusSent,    badge: 'badge-info' },
    ACCEPTED: { label: dict.status.accepted,   badge: 'badge-success' },
    REJECTED: { label: dict.status.rejected,    badge: 'badge-danger' },
    INVOICED: { label: dict.finance.statusPaid,   badge: 'badge-primary' }, // We use Paid/Invoiced similarly here
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.sales.quotesTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.sales.quotesSubtitle}</p>
        </div>
        <Link href="/sales/quotes/new" className="btn btn-primary">
          {dict.sales.createQuote}
        </Link>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', fontWeight: 700 }}>{dict.sales.history} ({quotes.length})</h2>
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
              {quotes.map(quote => {
                const s = statusMap[quote.status] || { label: quote.status, badge: 'badge-info' }
                return (
                  <tr key={quote.id}>
                    <td style={{ fontWeight: 700 }}>
                      <Link href={`/sales/quotes/${quote.id}`} style={{ color: 'var(--primary-color)', textDecoration: 'none' }}>
                        {quote.reference}
                      </Link>
                    </td>
                    <td>{quote.customer.name}</td>
                    <td style={{ fontWeight: 600 }}>{quote.total.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</td>
                    <td>
                      <span className={`badge ${s.badge}`}>
                        {s.label}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{quote.createdAt.toLocaleDateString('fr-FR')}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {quote.status === 'DRAFT' && (
                          <form action={async () => { "use server"; await updateQuoteStatus(quote.id, 'SENT'); }}>
                            <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}>{dict.sales.btnSend}</button>
                          </form>
                        )}
                        {quote.status === 'SENT' && (
                          <>
                            <form action={async () => { "use server"; await updateQuoteStatus(quote.id, 'ACCEPTED'); }}>
                              <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', background: '#dcfce7', color: '#166534' }}>{dict.sales.btnAccept}</button>
                            </form>
                            <form action={async () => { "use server"; await updateQuoteStatus(quote.id, 'REJECTED'); }}>
                              <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', background: '#fee2e2', color: '#991b1b' }}>{dict.sales.btnReject}</button>
                            </form>
                          </>
                        )}
                        {quote.status === 'ACCEPTED' && (
                          <form action={async () => { 
                            "use server"; 
                            const invoice = await convertQuoteToInvoice(quote.id);
                            redirect(`/finance/invoices/${invoice.id}`)
                          }}>
                            <button type="submit" className="btn btn-primary" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}>
                              {dict.sales.btnInvoice}
                            </button>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {quotes.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>{dict.sales.noQuotes}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
