import { getInvoices } from "@/app/finance-actions"
import { getCompanyInfo } from "@/app/settings-actions"
import Link from "next/link"
import { Badge, ButtonLink, Card, FilterTabs, Metric, MetricGrid, PageHeader, SearchInput, Table, THead, TBody, Tr, Th, Td, EmptyRow, type BadgeTone } from "@/components/ui"
import { cn } from "@/lib/cn"
import { getDictionary } from "@/lib/i18n/getDictionary"
import { formatMoney, isOverdue, round2 } from "@/lib/invoicing"
import { matchesSearch } from "@/lib/search"

// Liste des factures, partagée par Finance (/finance/invoices) et Facturation (/billing/invoices)
export default async function InvoiceListView({ basePath, status, q = "" }: { basePath: string; status?: string; q?: string }) {
  const [allInvoices, company, { dict }] = await Promise.all([getInvoices(), getCompanyInfo(), getDictionary()])
  const currency = company?.currency || 'CDF'

  const statusMap: Record<string, { label: string; badge: BadgeTone }> = {
    DRAFT:          { label: dict.finance.statusDraft, badge: 'warning' },
    SENT:           { label: dict.finance.statusSent, badge: 'info' },
    PARTIALLY_PAID: { label: dict.finance.statusPartiallyPaid, badge: 'warning' },
    PAID:           { label: dict.finance.statusPaid, badge: 'success' },
    CANCELLED:      { label: dict.finance.statusCancelled, badge: 'danger' },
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

  const posLabel = 'Vente Comptoir (POS)'
  const byStatus = allInvoices.filter(inv =>
    !status ? true : status === 'OVERDUE' ? isOverdue(inv) : inv.status === status
  )
  // Recherche : numéro de facture, client (nom, téléphone, e-mail) ou montant
  const invoices = byStatus.filter(inv => matchesSearch(q, [
    inv.reference, inv.customer?.name, inv.customer?.phone, inv.customer?.email,
    inv.source === 'POS' ? posLabel : null, String(inv.total),
  ]))
  const query = q.trim() ? `q=${encodeURIComponent(q.trim())}` : ''

  const open = allInvoices.filter(inv => inv.status === 'SENT' || inv.status === 'PARTIALLY_PAID')
  const toCollect = round2(open.reduce((sum, inv) => sum + inv.total - inv.amountPaid, 0))
  const overdue = round2(open.filter(isOverdue).reduce((sum, inv) => sum + inv.total - inv.amountPaid, 0))
  const drafts = allInvoices.filter(inv => inv.status === 'DRAFT').length

  return (
    <div>
      <PageHeader
        title={dict.finance.invoicesTitle}
        subtitle={dict.finance.invoicesSubtitle}
        actions={<ButtonLink href={`${basePath}/new`}>+ {dict.finance.newInvoice}</ButtonLink>}
      />

      <MetricGrid className="grid-cols-2">
        <Metric label={dict.finance.toCollect} value={formatMoney(toCollect, currency)} />
        <Metric label={dict.finance.overdueAmount} value={formatMoney(overdue, currency)} valueClassName={overdue > 0 ? "text-red-700" : undefined} />
        <Metric label={dict.finance.draftsCount} value={drafts} className="col-span-2 sm:col-span-1" />
      </MetricGrid>

      <Card>
        <FilterTabs
          items={filters.map(f => ({
            href: f.key ? `${basePath}?status=${f.key}${query && `&${query}`}` : `${basePath}${query && `?${query}`}`,
            label: f.label,
            active: (status || '') === f.key,
          }))}
        />

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-bold">
            {dict.finance.history} ({query ? `${invoices.length} / ${byStatus.length}` : invoices.length})
          </h2>
          <SearchInput defaultValue={q} placeholder={dict.finance.searchPlaceholder} className="sm:max-w-sm" />
        </div>
        <Table>
          <THead>
            <tr>
              <Th>{dict.sales.tableRef}</Th>
              <Th>{dict.sales.tableClient}</Th>
              <Th>{dict.finance.tableIssued}</Th>
              <Th>{dict.finance.tableDue}</Th>
              <Th>{dict.sales.tableAmount}</Th>
              <Th>{dict.finance.tableBalance}</Th>
              <Th>{dict.sales.tableStatus}</Th>
            </tr>
          </THead>
          <TBody>
            {invoices.map(invoice => {
              const s = statusMap[invoice.status] || { label: invoice.status, badge: 'info' as const }
              const late = isOverdue(invoice)
              const balance = round2(invoice.total - invoice.amountPaid)
              return (
                <Tr key={invoice.id}>
                  <Td className="font-bold whitespace-nowrap">
                    <Link href={`${basePath}/${invoice.id}`} className="text-primary no-underline hover:text-primary-dark">
                      {invoice.status === 'DRAFT' ? dict.finance.statusDraft : invoice.reference}
                    </Link>
                  </Td>
                  <Td>{invoice.customer?.name || (invoice.source === 'POS' ? posLabel : 'Client inconnu')}</Td>
                  <Td className="text-[0.85rem] whitespace-nowrap text-muted">{(invoice.issuedAt || invoice.createdAt).toLocaleDateString('fr-FR')}</Td>
                  <Td className={cn("text-[0.85rem] whitespace-nowrap", late ? "font-bold text-red-700" : "text-muted")}>
                    {invoice.dueDate ? invoice.dueDate.toLocaleDateString('fr-FR') : '—'}
                  </Td>
                  <Td className="font-semibold whitespace-nowrap">{formatMoney(invoice.total, invoice.currency)}</Td>
                  <Td className="whitespace-nowrap">
                    {invoice.status === 'CANCELLED' || invoice.status === 'DRAFT' ? '—' : formatMoney(balance, invoice.currency)}
                    {invoice.source !== 'POS' && (invoice.status === 'SENT' || invoice.status === 'PARTIALLY_PAID') && (
                      <ButtonLink href={`${basePath}/${invoice.id}#encaissement`} size="sm" variant="primary-soft" className="mt-1.5 flex w-fit">{dict.sales.btnCollect}</ButtonLink>
                    )}
                    {invoice.status === 'DRAFT' && (
                      <ButtonLink href={`${basePath}/${invoice.id}#encaissement`} size="sm" variant="outline" className="mt-1.5 flex w-fit">{dict.sales.btnOpenInvoice}</ButtonLink>
                    )}
                  </Td>
                  <Td>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone={s.badge}>{s.label}</Badge>
                      {late && <Badge tone="danger">{dict.finance.statusOverdue}</Badge>}
                    </div>
                  </Td>
                </Tr>
              )
            })}
            {invoices.length === 0 && (
              <EmptyRow colSpan={7}>
                {query && byStatus.length > 0 ? dict.finance.noSearchResults.replace('{q}', q.trim()) : dict.finance.noInvoices}
              </EmptyRow>
            )}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
