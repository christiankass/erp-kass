import { getUsers, getAllRoles, updateUserRole } from "@/app/settings-actions"
import { Shield, UserCog } from "lucide-react"
import { Badge, Button, Card, PageHeader, Select, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"

export default async function UsersPage() {
  const users = await getUsers()
  const roles = await getAllRoles()

  return (
    <div>
      <PageHeader title="Gestion des Utilisateurs" subtitle="Assignez les rôles et droits d'accès à vos collaborateurs" />

      <Card>
        <div className="mb-6 flex items-center gap-3">
          <UserCog size={24} className="text-primary" />
          <h2 className="text-xl font-bold">Comptes Utilisateurs ({users.length})</h2>
        </div>

        <Table>
          <THead>
            <tr>
              <Th>Nom Complet</Th>
              <Th>Email</Th>
              <Th>Rôle Actuel</Th>
              <Th>Changer le Rôle</Th>
            </tr>
          </THead>
          <TBody>
            {users.map(user => (
              <Tr key={user.id}>
                <Td className="font-semibold">{user.name}</Td>
                <Td className="text-muted">{user.email}</Td>
                <Td>
                  <Badge tone="info" dot={false}>
                    <Shield size={12} />
                    {user.role?.name || 'Aucun'}
                  </Badge>
                </Td>
                <Td>
                  <form action={async (formData) => {
                    "use server";
                    const newRoleId = formData.get('roleId') as string;
                    await updateUserRole(user.id, newRoleId);
                  }} className="flex flex-wrap gap-2 max-md:clear-left max-md:pt-1">
                    <Select name="roleId" defaultValue={user.roleId} className="min-w-40 flex-1 py-2 md:min-w-[150px]" aria-label="Nouveau rôle">
                      {roles.map(role => (
                        <option key={role.id} value={role.id}>{role.name}</option>
                      ))}
                    </Select>
                    <Button type="submit" size="sm">Mettre à jour</Button>
                  </form>
                </Td>
              </Tr>
            ))}
            {users.length === 0 && <EmptyRow colSpan={4}>Aucun utilisateur trouvé.</EmptyRow>}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
