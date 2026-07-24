import { getLeaveRequests, createLeaveRequest, updateLeaveRequestStatus, getEmployees } from "@/app/hr-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function LeaveRequestsPage() {
  const leaves = await getLeaveRequests()
  const employees = await getEmployees()
  const { dict } = await getDictionary()
  
  const typeLabels: Record<string, string> = {
    PAID: dict.hr.paidLeave, SICK: dict.hr.sickLeave, UNPAID: dict.hr.unpaidLeave
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.hr.leavesTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.hr.leavesSubtitle}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '2rem', alignItems: 'start' }}>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>{dict.hr.leavesRequests}</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>{dict.hr.tableEmployee}</th>
                  <th>{dict.hr.tableType}</th>
                  <th>{dict.hr.tableDates}</th>
                  <th>{dict.hr.tableStatus}</th>
                  <th>{dict.hr.tableDecision}</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map(leave => (
                  <tr key={leave.id}>
                    <td style={{ fontWeight: 600 }}>{leave.employee.firstName} {leave.employee.lastName}</td>
                    <td style={{ fontSize: '0.9rem' }}>{typeLabels[leave.type] || leave.type}</td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {new Date(leave.startDate).toLocaleDateString('fr-FR')} → {new Date(leave.endDate).toLocaleDateString('fr-FR')}
                    </td>
                    <td>
                      <span className={`badge ${leave.status === 'APPROVED' ? 'badge-success' : leave.status === 'REJECTED' ? 'badge-danger' : 'badge-warning'}`}>
                        {leave.status === 'PENDING' ? dict.hr.statusPending : leave.status === 'APPROVED' ? dict.hr.statusApproved : dict.hr.statusRejected}
                      </span>
                    </td>
                    <td>
                      {leave.status === 'PENDING' && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <form action={async () => { "use server"; await updateLeaveRequestStatus(leave.id, 'APPROVED') }}>
                            <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem', background: '#dcfce7', color: '#166534' }}>{dict.hr.btnApprove}</button>
                          </form>
                          <form action={async () => { "use server"; await updateLeaveRequestStatus(leave.id, 'REJECTED') }}>
                            <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem', background: '#fee2e2', color: '#991b1b' }}>{dict.hr.btnReject}</button>
                          </form>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {leaves.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>{dict.hr.noLeaves}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>{dict.hr.newRequest}</h2>
          {employees.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{dict.hr.noEmployeesFound}</p>
          ) : (
            <form action={createLeaveRequest} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label">{dict.hr.employeeRequired}</label>
                <select name="employeeId" className="form-select" required>
                  <option value="">{dict.hr.selectEmployee}</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">{dict.hr.leaveType}</label>
                <select name="type" className="form-select" required>
                  <option value="PAID">{dict.hr.paidLeave}</option>
                  <option value="SICK">{dict.hr.sickLeave}</option>
                  <option value="UNPAID">{dict.hr.unpaidLeave}</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label className="form-label">{dict.hr.startDate}</label>
                  <input type="date" name="startDate" className="form-input" required />
                </div>
                <div>
                  <label className="form-label">{dict.hr.endDate}</label>
                  <input type="date" name="endDate" className="form-input" required />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                {dict.hr.btnSubmitRequest}
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  )
}
