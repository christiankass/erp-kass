import { getDailyAttendance, saveAttendance } from "@/app/hr-actions"
import Link from "next/link"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function AttendancePage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const resolvedSearchParams = await searchParams;
  const dateStr = resolvedSearchParams.d || new Date().toISOString().split('T')[0]
  
  const attendanceRecords = await getDailyAttendance(dateStr)
  const { dict } = await getDictionary()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.hr.attendanceTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.hr.attendanceSubtitle}</p>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <form style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <label className="form-label" style={{ margin: 0 }}>{dict.hr.attendanceDate}</label>
            <input type="date" name="d" defaultValue={dateStr} className="form-input" style={{ width: 'auto' }} />
            <button type="submit" className="btn btn-primary">{dict.hr.btnConsult}</button>
          </form>
          
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div className="badge badge-success" style={{ padding: '0.5rem 1rem' }}>{dict.hr.presentCount} {attendanceRecords.filter(r => r.attendance?.status === 'PRESENT').length}</div>
            <div className="badge badge-warning" style={{ padding: '0.5rem 1rem' }}>{dict.hr.absentCount} {attendanceRecords.filter(r => r.attendance?.status === 'ABSENT').length}</div>
          </div>
        </div>

        <div className="erp-table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>{dict.hr.tableEmployee}</th>
                <th>{dict.hr.tablePosition}</th>
                <th>{dict.hr.statusToday}</th>
                <th>{dict.hr.notesProof}</th>
                <th>{dict.hr.tableAction}</th>
              </tr>
            </thead>
            <tbody>
              {attendanceRecords.map(record => (
                <tr key={record.employee.id}>
                  <td style={{ fontWeight: 600 }}>{record.employee.firstName} {record.employee.lastName}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{record.employee.position || '—'}</td>
                  
                  {/* Form inline to update attendance */}
                  <td colSpan={3} style={{ padding: 0 }}>
                    <form action={async (formData) => {
                      "use server"
                      const status = formData.get('status') as string
                      const notes = formData.get('notes') as string
                      await saveAttendance(dateStr, record.employee.id, status, notes)
                    }} style={{ display: 'flex', width: '100%' }}>
                      
                      <div style={{ padding: '0.75rem 1rem', width: '33%', display: 'flex', alignItems: 'center' }}>
                        <select name="status" className="form-select" defaultValue={record.attendance?.status || 'PRESENT'} style={{ background: record.attendance?.status === 'ABSENT' ? '#fef2f2' : record.attendance?.status === 'PRESENT' ? '#f0fdf4' : 'white' }}>
                          <option value="PRESENT">{dict.hr.statusPresent}</option>
                          <option value="ABSENT">{dict.hr.statusAbsent}</option>
                          <option value="LATE">{dict.hr.statusLate}</option>
                          <option value="HALF_DAY">{dict.hr.statusHalfDay}</option>
                        </select>
                      </div>
                      
                      <div style={{ padding: '0.75rem 1rem', width: '33%' }}>
                        <input type="text" name="notes" className="form-input" placeholder={dict.hr.notesPlaceholder} defaultValue={record.attendance?.notes || ''} />
                      </div>
                      
                      <div style={{ padding: '0.75rem 1rem', width: '34%', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                        <button type="submit" className="btn" style={{ fontSize: '0.85rem' }}>{dict.hr.btnSave}</button>
                      </div>
                    </form>
                  </td>
                </tr>
              ))}
              {attendanceRecords.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    {dict.hr.noEmployeeFound}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
