import { getUsers, getAllRoles, updateUserRole } from "@/app/settings-actions"
import { Shield, UserCog } from "lucide-react"

export default async function UsersPage() {
  const users = await getUsers()
  const roles = await getAllRoles()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Gestion des Utilisateurs</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Assignez les rôles et droits d&apos;accès à vos collaborateurs</p>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <UserCog size={24} color="var(--primary-color)" />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Comptes Utilisateurs ({users.length})</h2>
        </div>

        <div className="erp-table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Nom Complet</th>
                <th>Email</th>
                <th>Rôle Actuel</th>
                <th>Changer le Rôle</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td style={{ fontWeight: 600 }}>{user.name}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{user.email}</td>
                  <td>
                    <span className="badge badge-info" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Shield size={12} />
                      {user.role?.name || 'Aucun'}
                    </span>
                  </td>
                  <td>
                    <form action={async (formData) => {
                      "use server";
                      const newRoleId = formData.get('roleId') as string;
                      await updateUserRole(user.id, newRoleId);
                    }} style={{ display: 'flex', gap: '0.5rem' }}>
                      <select name="roleId" className="form-select" defaultValue={user.roleId} style={{ minWidth: '150px' }}>
                        {roles.map(role => (
                          <option key={role.id} value={role.id}>{role.name}</option>
                        ))}
                      </select>
                      <button type="submit" className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                        Mettre à jour
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem' }}>Aucun utilisateur trouvé.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
