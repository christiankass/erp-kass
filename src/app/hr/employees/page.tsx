import { getEmployees, createEmployee, deleteEmployee } from "@/app/hr-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function EmployeesPage() {
  const employees = await getEmployees()
  const { dict } = await getDictionary()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.hr.employeesTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.hr.employeesSubtitle}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem', alignItems: 'start' }}>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>{dict.hr.headcount} ({employees.length})</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>{dict.hr.tableEmployee}</th>
                  <th>{dict.hr.tableEmail}</th>
                  <th>{dict.hr.tablePosition}</th>
                  <th>{dict.hr.tableDepartment}</th>
                  <th>{dict.hr.tableContract}</th>
                  <th>{dict.hr.tableBaseSalary}</th>
                  <th>{dict.hr.tableAction}</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(e => (
                  <tr key={e.id}>
                    <td style={{ fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-dark)', fontWeight: 700, fontSize: '0.85rem' }}>
                          {e.firstName[0]}{e.lastName[0]}
                        </div>
                        {e.firstName} {e.lastName}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{e.email || '—'}</td>
                    <td>{e.position || '—'}</td>
                    <td><span className="badge badge-info">{e.department?.name || 'Général'}</span></td>
                    <td>
                      <span className={`badge ${e.contractType === 'CDI' ? 'badge-success' : 'badge-warning'}`}>
                        {e.contractType || 'CDI'}
                      </span>
                    </td>
                    <td style={{ fontWeight: 500 }}>
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(e.baseSalary || 0)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        <a href={`/hr/employees/${e.id}`} style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: 600, fontSize: '0.85rem' }}>
                          {dict.hr.btnEdit}
                        </a>
                        <form action={async () => { "use server"; await deleteEmployee(e.id) }}>
                          <button type="submit" style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>
                            {dict.hr.btnRemove}
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
                {employees.length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>{dict.hr.noEmployees}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>{dict.hr.newEmployee}</h2>
          <form action={createEmployee} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label className="form-label">{dict.hr.firstName}</label>
                <input type="text" name="firstName" className="form-input" placeholder="Jean" required />
              </div>
              <div>
                <label className="form-label">{dict.hr.lastName}</label>
                <input type="text" name="lastName" className="form-input" placeholder="Martin" required />
              </div>
            </div>
            <div>
              <label className="form-label">{dict.hr.proEmail}</label>
              <input type="email" name="email" className="form-input" placeholder="jean.martin@entreprise.com" />
            </div>
            <div>
              <label className="form-label">{dict.hr.function}</label>
              <input type="text" name="position" className="form-input" placeholder="Directeur Commercial" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label className="form-label">{dict.hr.contractType}</label>
                <select name="contractType" className="form-select">
                  <option value="CDI">CDI</option>
                  <option value="CDD">CDD</option>
                  <option value="STAGE">Stage</option>
                  <option value="INTERIM">Intérim</option>
                  <option value="FREELANCE">Freelance</option>
                </select>
              </div>
              <div>
                <label className="form-label">{dict.hr.hireDate}</label>
                <input type="date" name="hireDate" className="form-input" defaultValue={new Date().toISOString().split('T')[0]} />
              </div>
            </div>
            <div>
              <label className="form-label">{dict.hr.monthlySalary}</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="number" name="baseSalary" className="form-input" placeholder="2500" min="0" step="100" style={{ flex: 1 }} />
                <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>€</span>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              {dict.hr.btnSaveEmployee}
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
