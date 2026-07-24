import { getTasks, createTask, updateTaskStatus, getProjects } from "@/app/ops-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function TasksPage() {
  const tasks = await getTasks()
  const projects = await getProjects()
  const { dict } = await getDictionary()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.ops.tasksTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.ops.tasksSubtitle}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem', alignItems: 'start' }}>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>{dict.ops.tasksBoard} ({tasks.length})</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>{dict.ops.tableProject}</th>
                  <th>{dict.ops.tableTask}</th>
                  <th>{dict.ops.tableStatus}</th>
                  <th>{dict.ops.tableAction}</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map(task => (
                  <tr key={task.id}>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{task.project.name}</td>
                    <td style={{ fontWeight: 600 }}>{task.title}</td>
                    <td>
                      <span style={{
                        padding: '0.25rem 0.65rem',
                        borderRadius: '999px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: task.status === 'DONE' ? '#dcfce7' : task.status === 'IN_PROGRESS' ? '#fef3c7' : '#f1f5f9',
                        color: task.status === 'DONE' ? '#166534' : task.status === 'IN_PROGRESS' ? '#92400e' : '#475569'
                      }}>
                        {task.status === 'TODO' ? dict.ops.statusTodo : task.status === 'IN_PROGRESS' ? dict.ops.statusInProgress : dict.ops.statusDone}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        {task.status === 'TODO' && (
                          <form action={async () => { "use server"; await updateTaskStatus(task.id, 'IN_PROGRESS') }}>
                            <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', background: '#fef3c7', color: '#92400e' }}>{dict.ops.btnStartTask}</button>
                          </form>
                        )}
                        {task.status === 'IN_PROGRESS' && (
                          <form action={async () => { "use server"; await updateTaskStatus(task.id, 'DONE') }}>
                            <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', background: '#dcfce7', color: '#166534' }}>{dict.ops.btnValidateTask}</button>
                          </form>
                        )}
                        {task.status === 'DONE' && (
                          <form action={async () => { "use server"; await updateTaskStatus(task.id, 'TODO') }}>
                            <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', background: '#f1f5f9', color: '#64748b' }}>{dict.ops.btnReopenTask}</button>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {tasks.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>{dict.ops.noTasks}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>{dict.ops.newTask}</h2>
          {projects.length === 0 ? (
            <div style={{ padding: '1rem', background: '#fef9c3', borderRadius: '8px', color: '#713f12', fontSize: '0.9rem' }}>
              {dict.ops.warnCreateProjectFirst} <strong>{dict.ops.projectsWord}</strong> {dict.ops.warnCreateProjectSecond}
            </div>
          ) : (
            <form action={createTask} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label">{dict.ops.formTaskTitleRequired}</label>
                <input type="text" name="title" className="form-input" placeholder={dict.ops.phTaskTitle} required />
              </div>
              <div>
                <label className="form-label">{dict.ops.formProjectRequired}</label>
                <select name="projectId" className="form-select" required>
                  <option value="">{dict.ops.selectProject}</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                {dict.ops.btnCreateTask}
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  )
}
