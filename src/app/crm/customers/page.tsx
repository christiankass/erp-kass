import { getCustomers } from "@/app/sales-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"
import { ButtonLink, Card, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { formatMoney } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"

export default async function CustomersPage() {
  const currency = await getCompanyCurrency()
  const customers = await getCustomers()
  const { dict } = await getDictionary()

  return (
    <div>
      <PageHeader title={dict.crm.customersTitle} subtitle={dict.crm.customersSubtitle} />

      <Card>
        <h2 className="mb-4 text-xl font-bold">{dict.crm.list}</h2>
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
                  <ButtonLink href={`/crm/customers/${customer.id}`} variant="secondary" size="sm">{dict.crm.btnView}</ButtonLink>
                </Td>
              </Tr>
            ))}
            {customers.length === 0 && <EmptyRow colSpan={6}>{dict.crm.noCustomers}</EmptyRow>}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
