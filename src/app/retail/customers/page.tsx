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
      <PageHeader title={dict.retail.customersTitle} subtitle={dict.retail.customersSubtitle} />

      <Card>
        <h2 className="mb-4 text-xl font-bold">{dict.retail.customersList}</h2>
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
            {customers.length === 0 && <EmptyRow colSpan={6}>{dict.retail.noCustomers}</EmptyRow>}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
