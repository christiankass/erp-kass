import { getProjects, createProject, updateProjectStatus, deleteProject } from "@/app/ops-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function ProjectsPage() {
  const projects = await getProjects()
  const { dict } = await getDictionary()

  const statusMap: Record<string, { label: string; bg: string; color: string }> = {
    PLANNING:  { label: dict.ops.statusPlanning, bg: '#e0f2fe', color: '#075985' },
    ACTIVE:    { label: dict.ops.statusActive,      bg: '#dcfce7', color: '#166534' },
    COMPLETED: { label: dict.ops.statusCompleted,       bg: '#f3f4f6', color: '#374151' },
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.ops.projectsTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.ops.projectsSubtitle}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem', alignItems: 'start' }}>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>{dict.ops.projectsCount} ({projects.length})</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>{dict.ops.tableName}</th>
                  <th>{dict.ops.tableStatus}</th>
                  <th>{dict.ops.tableTasks}</th>
                  <th>{dict.ops.tableActions}</th>
                </tr>
              </thead>
              <tbody>
                {projects.map(p => {
                  const s = statusMap[p.status] || { label: p.status, bg: '#f1f5f9', color: '#475569' }
                  return (
                    <tr key={p.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        {p.description && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{p.description}</div>}
                      </td>
                      <td>
                        <span style={{ padding: '0.25rem 0.65rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600, backgroundColor: s.bg, color: s.color }}>
                          {s.label}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-info">{p.tasks?.length || 0} {dict.ops.tasksCount}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          {p.status === 'PLANNING' && (
                            <form action={async () => { "use server"; await updateProjectStatus(p.id, 'ACTIVE') }}>
                              <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', background: '#dcfce7', color: '#166534' }}>{dict.ops.btnStart}</button>
                            </form>
                          )}
                          {p.status === 'ACTIVE' && (
                            <form action={async () => { "use server"; await updateProjectStatus(p.id, 'COMPLETED') }}>
                              <button type="submit" className="btn" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', background: '#f3f4f6', color: '#374151' }}>{dict.ops.btnClose}</button>
                            </form>
                          )}
                          <form action={async () => { "use server"; await deleteProject(p.id) }}>
                            <button type="submit" style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>{dict.ops.btnDelete}</button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {projects.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>{dict.ops.noProjects}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>{dict.ops.newProject}</h2>
          <form action={createProject} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">{dict.ops.formName}</label>
              <input type="text" name="name" className="form-input" placeholder={dict.ops.namePlaceholder} required />
            </div>
            <div>
              <label className="form-label">{dict.ops.formDesc}</label>
              <textarea name="description" className="form-input" rows={3} placeholder={dict.ops.descPlaceholder} style={{ resize: 'vertical' }}></textarea>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              {dict.ops.btnSubmit}
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
