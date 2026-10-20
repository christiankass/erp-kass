import { getAllRoles } from "@/app/settings-actions"
import { Shield, Key } from "lucide-react"
import Link from "next/link"

export default async function RolesPage() {
  const roles = await getAllRoles()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Gestion des Rôles & Permissions</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Configurez les accès granulaires pour chaque type d&apos;utilisateur</p>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <Shield size={24} color="var(--primary-color)" />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Rôles Disponibles ({roles.length})</h2>
        </div>

        <div className="erp-table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Nom du Rôle</th>
                <th>Utilisateurs Assignés</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {roles.map(role => (
                <tr key={role.id}>
                  <td style={{ fontWeight: 600 }}>{role.name}</td>
                  <td>
                    <span className="badge badge-info">{role._count.users} utilisateurs</span>
                  </td>
                  <td>
                    <Link href={`/settings/roles/${role.id}`} className="btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                      <Key size={14} /> Gérer les Permissions
                    </Link>
                  </td>
                </tr>
              ))}
              {roles.length === 0 && (
                <tr><td colSpan={3} style={{ textAlign: 'center', padding: '2rem' }}>Aucun rôle configuré.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
