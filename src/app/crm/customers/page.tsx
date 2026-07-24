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
          <h1 className="page-title">{dict.crm.customersTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.crm.customersSubtitle}</p>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{dict.crm.list}</h2>
        <div className="erp-table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>{dict.crm.tableId}</th>
                <th>{dict.crm.tableName}</th>
                <th>{dict.crm.tableEmail}</th>
                <th>{dict.crm.tablePhone}</th>
                <th>{dict.crm.tableCredit}</th>
                <th>{dict.crm.tableAction}</th>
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
                    <Link href={`/crm/customers/${customer.id}`} className="btn" style={{ background: '#e2e8f0', color: '#475569', fontSize: '0.875rem', textDecoration: 'none' }}>{dict.crm.btnView}</Link>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr><td colSpan={6} style={{textAlign: 'center'}}>{dict.crm.noCustomers}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
