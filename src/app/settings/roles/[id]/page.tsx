import { getRoleById, getAllPermissions, createPermission, toggleRolePermission } from "@/app/settings-actions"
import { redirect } from "next/navigation"
import { Button, Card, CreateDialog, Field, Input, PageHeader, FormActions } from "@/components/ui"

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
      <PageHeader
        back={{ href: "/settings", label: "Retour aux Paramètres" }}
        title={<>Édition du Rôle : <span className="text-primary">{role.name}</span></>}
        subtitle="Cochez les permissions pour accorder l'accès."
        actions={
          <CreateDialog label="Nouvelle permission">
            <form action={createPermission}>
              <Field label="Nom de l'Action (ex: VIEW_FINANCE)" htmlFor="perm-name">
                <Input id="perm-name" type="text" name="name" placeholder="NOM_DE_LA_PERMISSION" required />
              </Field>
              <FormActions>
                <Button type="submit">Créer la permission</Button>
              </FormActions>
            </form>
          </CreateDialog>
        }
      />

      <Card>
        <h2 className="mb-4 text-xl font-bold">Permissions Disponibles</h2>

        <div className="flex flex-col gap-2">
          {allPermissions.map(perm => {
            const isAssigned = assignedPermissionIds.includes(perm.id)
            return (
              <div key={perm.id} className="flex items-center justify-between gap-3 rounded-lg border border-line p-3">
                <div className="min-w-0">
                  <div className="font-mono font-semibold break-all">{perm.name}</div>
                  <div className="text-xs break-all text-muted">ID: {perm.id}</div>
                </div>
                <form action={async () => { "use server"; await toggleRolePermission(role.id, perm.id, !isAssigned); }}>
                  <Button type="submit" variant={isAssigned ? "danger-soft" : "success-soft"} className="w-[100px]">
                    {isAssigned ? 'Retirer' : 'Ajouter'}
                  </Button>
                </form>
              </div>
            )
          })}

          {allPermissions.length === 0 && (
            <div className="rounded-lg bg-slate-50 p-4 text-center text-muted">
              Aucune permission créée pour le moment. Créez-en une avec « Nouvelle permission ».
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
