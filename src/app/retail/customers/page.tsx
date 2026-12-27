import { getCustomers } from "@/app/sales-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"
import { ButtonLink, Card, PageHeader, SearchInput, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { formatMoney } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"
import { matchesSearch } from "@/lib/search"

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams
  const currency = await getCompanyCurrency()
  const allCustomers = await getCustomers()
  const customers = allCustomers
    .filter(c => matchesSearch(q, [c.name, c.phone, c.email]))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"))
  const { dict } = await getDictionary()

  return (
    <div>
      <PageHeader title={dict.retail.customersTitle} subtitle={dict.retail.customersSubtitle} />

      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-bold">
            {dict.retail.customersList} ({q ? `${customers.length} / ${allCustomers.length}` : allCustomers.length})
          </h2>
          <SearchInput defaultValue={q} placeholder={dict.retail.searchPlaceholder} className="sm:max-w-sm" />
        </div>
        <Table>
          <THead>
            <tr>
              <Th>{dict.retail.tableCustomerId}</Th>
              <Th>{dict.retail.tableName}</Th>
              <Th>{dict.retail.tableEmail}</Th>
              <Th>{dict.retail.tablePhone}</Th>
              <Th>{dict.retail.tableCreditLimit}</Th>
              <Th>{dict.retail.tableAction}</Th>
            </tr>
          </THead>
          <TBody>
            {customers.map(customer => (
              <Tr key={customer.id}>
                <Td><span className="font-mono text-xs text-slate-400">{customer.id.substring(0,8)}</span></Td>
                <Td className="font-medium">{customer.name}</Td>
                <Td>{customer.email || '-'}</Td>
                <Td className="whitespace-nowrap">{customer.phone || '-'}</Td>
                <Td className="whitespace-nowrap">{formatMoney(customer.creditLimit, currency)}</Td>
                <Td>
                  <ButtonLink href={`/retail/customers/${customer.id}`} variant="secondary" size="sm">{dict.retail.btnViewProfile}</ButtonLink>
                </Td>
              </Tr>
            ))}
            {customers.length === 0 && (
              <EmptyRow colSpan={6}>
                {q && allCustomers.length > 0 ? dict.retail.noSearchResults.replace("{q}", q) : dict.retail.noCustomers}
              </EmptyRow>
            )}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
