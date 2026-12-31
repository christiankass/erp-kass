import { getQuotes, getQuoteTaxRate, updateQuoteStatus, convertQuoteToInvoice } from "@/app/sales-actions"
import Link from "next/link"
import { Badge, Button, ButtonLink, Card, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow, type BadgeTone } from "@/components/ui"
import { redirect } from "next/navigation"
import { getDictionary } from "@/lib/i18n/getDictionary"
import { formatMoney, invoiceTotals, quoteTaxedLines } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"

export default async function QuotesPage() {
  const currency = await getCompanyCurrency()
  const [quotes, taxRate] = await Promise.all([getQuotes(), getQuoteTaxRate()])
  const { dict } = await getDictionary()

  const statusMap: Record<string, { label: string; badge: BadgeTone }> = {
    DRAFT:    { label: dict.finance.statusDraft, badge: 'warning' },
    SENT:     { label: dict.finance.statusSent,    badge: 'info' },
    ACCEPTED: { label: dict.status.accepted,   badge: 'success' },
    REJECTED: { label: dict.status.rejected,    badge: 'danger' },
    INVOICED: { label: dict.finance.statusInvoiced, badge: 'purple' },
  }

  return (
    <div>
      <PageHeader
        title={dict.sales.quotesTitle}
        subtitle={dict.sales.quotesSubtitle}
        actions={<ButtonLink href="/sales/quotes/new">{dict.sales.createQuote}</ButtonLink>}
      />

      <Card>
        <h2 className="mb-4 text-xl font-bold">{dict.sales.history} ({quotes.length})</h2>
        <Table>
          <THead>
            <tr>
              <Th>{dict.sales.tableRef}</Th>
              <Th>{dict.sales.tableClient}</Th>
              <Th>{dict.sales.tableAmount}</Th>
              <Th>{dict.sales.tableStatus}</Th>
              <Th>{dict.sales.tableDate}</Th>
              <Th>{dict.sales.tableActions}</Th>
            </tr>
          </THead>
          <TBody>
            {quotes.map(quote => {
              const s = statusMap[quote.status] || { label: quote.status, badge: 'info' as const }
              return (
                <Tr key={quote.id}>
                  <Td className="font-bold whitespace-nowrap">
                    <Link href={`/sales/quotes/${quote.id}`} className="text-primary no-underline hover:text-primary-dark">{quote.reference}</Link>
                  </Td>
                  <Td>{quote.customer.name}</Td>
                  {/* Montant TTC, avec la TVA que recevra la facture issue du devis */}
                  <Td className="font-semibold whitespace-nowrap">
                    {formatMoney(invoiceTotals(quoteTaxedLines(quote.lines, taxRate)).total, currency)}
                    {taxRate > 0 && <span className="block text-[0.8rem] font-normal text-muted">{formatMoney(quote.total, currency)} HT</span>}
                  </Td>
                  <Td><Badge tone={s.badge}>{s.label}</Badge></Td>
                  <Td className="text-[0.85rem] whitespace-nowrap text-muted">{quote.createdAt.toLocaleDateString('fr-FR')}</Td>
                  <Td>
                    <div className="flex flex-wrap gap-2">
                      {quote.status === 'DRAFT' && (
                        <form action={async () => { "use server"; await updateQuoteStatus(quote.id, 'SENT'); }}>
                          <Button type="submit" size="sm" variant="outline">{dict.sales.btnSend}</Button>
                        </form>
                      )}
                      {quote.status === 'SENT' && (
                        <>
                          <form action={async () => { "use server"; await updateQuoteStatus(quote.id, 'ACCEPTED'); }}>
                            <Button type="submit" size="sm" variant="success-soft">{dict.sales.btnAccept}</Button>
                          </form>
                          <form action={async () => { "use server"; await updateQuoteStatus(quote.id, 'REJECTED'); }}>
                            <Button type="submit" size="sm" variant="danger-soft">{dict.sales.btnReject}</Button>
                          </form>
                        </>
                      )}
                      {quote.status === 'ACCEPTED' && (
                        <form action={async () => {
                          "use server";
                          const invoice = await convertQuoteToInvoice(quote.id);
                          redirect(`/sales/invoices/${invoice.id}`)
                        }}>
                          <Button type="submit" size="sm">{dict.sales.btnInvoice}</Button>
                        </form>
                      )}
                      {quote.status === 'INVOICED' && quote.invoice && (
                        <ButtonLink href={`/sales/invoices/${quote.invoice.id}`} size="sm" variant={quote.invoice.status === 'PAID' ? 'outline' : 'primary'}>
                          {quote.invoice.status === 'DRAFT' ? dict.sales.btnOpenInvoice
                            : quote.invoice.status === 'SENT' || quote.invoice.status === 'PARTIALLY_PAID' ? dict.sales.btnCollect
                            : dict.sales.btnViewInvoice}
                        </ButtonLink>
                      )}
                    </div>
                  </Td>
                </Tr>
              )
            })}
            {quotes.length === 0 && <EmptyRow colSpan={6}>{dict.sales.noQuotes}</EmptyRow>}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
