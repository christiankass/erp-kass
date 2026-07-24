import { getCustomers } from "@/app/sales-actions"
import Link from "next/link"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function CustomersPage() {
  const customers = await getCustomers()
  const { dict } = await getDictionary()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.retail.customersTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.retail.customersSubtitle}</p>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{dict.retail.customersList}</h2>
        <div className="erp-table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>{dict.retail.tableCustomerId}</th>
                <th>{dict.retail.tableName}</th>
                <th>{dict.retail.tableEmail}</th>
                <th>{dict.retail.tablePhone}</th>
                <th>{dict.retail.tableCreditLimit}</th>
                <th>{dict.retail.tableAction}</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(customer => (
                <tr key={customer.id}>
                  <td><span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{customer.id.substring(0,8)}</span></td>
                  <td style={{ fontWeight: 500 }}>{customer.name}</td>
                  <td>{customer.email || '-'}</td>
                  <td>{customer.phone || '-'}</td>
                  <td>{customer.creditLimit.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</td>
                  <td>
                    <Link href={`/retail/customers/${customer.id}`} className="btn" style={{ background: '#e2e8f0', color: '#475569', fontSize: '0.875rem', textDecoration: 'none' }}>{dict.retail.btnViewProfile}</Link>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr><td colSpan={6} style={{textAlign: 'center'}}>{dict.retail.noCustomers}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
