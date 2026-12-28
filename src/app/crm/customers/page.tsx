import { getCustomers } from "@/app/sales-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"
import { ButtonLink, Card, PageHeader, SearchInput, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { formatMoney } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"
import { matchesSearch } from "@/lib/search"
import EditCustomerButton from "@/components/customers/EditCustomerButton"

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
      <PageHeader title={dict.crm.customersTitle} subtitle={dict.crm.customersSubtitle} />

      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-bold">
            {dict.crm.list} ({q ? `${customers.length} / ${allCustomers.length}` : allCustomers.length})
          </h2>
          <SearchInput defaultValue={q} placeholder={dict.crm.searchPlaceholder} className="sm:max-w-sm" />
        </div>
        <Table>
          <THead>
            <tr>
              <Th>{dict.crm.tableId}</Th>
              <Th>{dict.crm.tableName}</Th>
              <Th>{dict.crm.tableEmail}</Th>
              <Th>{dict.crm.tablePhone}</Th>
              <Th>{dict.crm.tableCredit}</Th>
              <Th>{dict.crm.tableAction}</Th>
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
                  <div className="flex flex-wrap justify-end gap-2 md:justify-start">
                    <ButtonLink href={`/crm/customers/${customer.id}`} variant="secondary" size="sm">{dict.crm.btnView}</ButtonLink>
                    <EditCustomerButton customer={customer} currency={currency} creditLimit size="sm" />
                  </div>
                </Td>
              </Tr>
            ))}
            {customers.length === 0 && (
              <EmptyRow colSpan={6}>
                {q && allCustomers.length > 0 ? dict.crm.noSearchResults.replace("{q}", q) : dict.crm.noCustomers}
              </EmptyRow>
            )}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
