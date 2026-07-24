import { getUsers, getRoles, createUser, deleteUser } from "@/app/actions"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export default async function UsersPage() {
  const session = await getServerSession(authOptions)
  const users = await getUsers()
  const roles = await getRoles()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Gestion des Utilisateurs</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Gérez les accès de votre entreprise</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem', alignItems: 'start' }}>

        {/* Liste */}
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', fontWeight: 700 }}>
            Membres de l'équipe ({users.length})
          </h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td style={{ fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-dark)', fontWeight: 700, fontSize: '0.8rem' }}>
                          {user.name.substring(0, 2).toUpperCase()}
                        </div>
                        {user.name}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{user.email}</td>
                    <td>
                      <span className={`badge ${user.role.name === 'ADMIN' ? 'badge-info' : 'badge-warning'}`}>
                        {user.role.name}
                      </span>
                    </td>
                    <td>
                      {(session?.user as any)?.email !== user.email && (
                        <form action={async () => {
                          "use server"
                          await deleteUser(user.id)
                        }}>
                          <button type="submit" style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>
                            Retirer
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>Aucun utilisateur trouvé.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Formulaire Inviter */}
        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', fontWeight: 700 }}>Inviter un collaborateur</h2>
          <form action={createUser} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">Nom complet</label>
              <input type="text" name="name" className="form-input" placeholder="Jean Dupont" required />
            </div>
            <div>
              <label className="form-label">Adresse email</label>
              <input type="email" name="email" className="form-input" placeholder="jean@entreprise.com" required />
            </div>
            <div>
              <label className="form-label">Mot de passe provisoire</label>
              <input type="password" name="password" className="form-input" placeholder="••••••••" required minLength={6} />
            </div>
            <div>
              <label className="form-label">Rôle</label>
              <select name="roleId" className="form-select" required>
                <option value="">-- Choisir un rôle --</option>
                {roles.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              Ajouter le membre
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
