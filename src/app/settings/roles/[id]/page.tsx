import { getRoleById, getAllPermissions, createPermission, toggleRolePermission } from "@/app/settings-actions"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function RolePermissionsPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const roleId = typeof params === 'object' && params !== null && 'id' in params ? String(params.id) : String(params);
  
  const role = await getRoleById(roleId)
  
  if (!role) {
    redirect('/settings')
  }

  const allPermissions = await getAllPermissions()
  const assignedPermissionIds = role.permissions.map(rp => rp.permissionId)

  return (
    <div>
      <div className="page-header">
        <div>
          <Link href="/settings" style={{ color: 'var(--primary-color)', textDecoration: 'none', marginBottom: '0.5rem', display: 'inline-block', fontSize: '0.875rem', fontWeight: 600 }}>&larr; Retour aux Paramètres</Link>
          <h1 className="page-title">Édition du Rôle : <span style={{ color: 'var(--primary-color)' }}>{role.name}</span></h1>
          <p style={{ color: 'var(--text-secondary)' }}>Cochez les permissions pour accorder l&apos;accès.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem' }}>
        
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Permissions Disponibles</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {allPermissions.map(perm => {
              const isAssigned = assignedPermissionIds.includes(perm.id)
              
              return (
                <div key={perm.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontFamily: 'monospace' }}>{perm.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>ID: {perm.id}</div>
                  </div>
                  <form action={async () => { "use server"; await toggleRolePermission(role.id, perm.id, !isAssigned); }}>
                    <button 
                      type="submit" 
                      className="btn" 
                      style={{ 
                        background: isAssigned ? '#fee2e2' : '#dcfce7', 
                        color: isAssigned ? '#b91c1c' : '#166534',
                        width: '100px'
                      }}
                    >
                      {isAssigned ? 'Retirer' : 'Ajouter'}
                    </button>
                  </form>
                </div>
              )
            })}

            {allPermissions.length === 0 && (
              <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)', background: '#f8fafc', borderRadius: '8px' }}>
                Aucune permission créée pour le moment. Utilisez le formulaire ci-contre.
              </div>
            )}
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Nouvelle Permission</h2>
          <form action={createPermission}>
            <div className="form-group">
              <label className="form-label">Nom de l&apos;Action (ex: VIEW_FINANCE)</label>
              <input type="text" name="name" className="form-input" placeholder="NOM_DE_LA_PERMISSION" required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Créer la permission</button>
          </form>
        </div>

      </div>
    </div>
  )
}
