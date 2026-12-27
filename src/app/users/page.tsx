import { getUsers, getRoles, createUser, deleteUser } from "@/app/actions"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { Avatar, Badge, Button, Card, Input, Label, PageHeader, Select, Table, THead, TBody, Tr, Th, Td, EmptyRow, CreateDialog, FormActions } from "@/components/ui"

export default async function UsersPage() {
  const session = await getServerSession(authOptions)
  const users = await getUsers()
  const roles = await getRoles()

  return (
    <div>
      <PageHeader
        title="Gestion des Utilisateurs" subtitle="Gérez les accès de votre entreprise"
        actions={
          <CreateDialog label="Nouvel utilisateur" title="Inviter un collaborateur">
            <form action={createUser} className="flex flex-col gap-4">
              <div>
                <Label htmlFor="name">Nom complet</Label>
                <Input id="name" type="text" name="name" placeholder="Jean Dupont" required />
              </div>
              <div>
                <Label htmlFor="email">Adresse email</Label>
                <Input id="email" type="email" name="email" placeholder="jean@entreprise.com" required />
              </div>
              <div>
                <Label htmlFor="password">Mot de passe provisoire</Label>
                <Input id="password" type="password" name="password" placeholder="••••••••" required minLength={6} autoComplete="new-password" />
              </div>
              <div>
                <Label htmlFor="roleId">Rôle</Label>
                <Select id="roleId" name="roleId" required>
                  <option value="">-- Choisir un rôle --</option>
                  {roles.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </Select>
              </div>
              <FormActions>
                <Button type="submit">Ajouter le membre</Button>
              </FormActions>
            </form>
          </CreateDialog>
        }
      />

      <Card>
        <h2 className="mb-6 text-[1.1rem] font-bold">Membres de l&apos;équipe ({users.length})</h2>
        <Table>
          <THead>
            <tr>
              <Th>Nom</Th>
              <Th>Email</Th>
              <Th>Rôle</Th>
              <Th>Action</Th>
            </tr>
          </THead>
          <TBody>
            {users.map(user => (
              <Tr key={user.id}>
                <Td className="font-semibold">
                  <div className="flex items-center gap-3">
                    <Avatar name={user.name} />
                    {user.name}
                  </div>
                </Td>
                <Td className="text-muted">{user.email}</Td>
                <Td>
                  <Badge tone={user.role.name === 'ADMIN' ? 'info' : 'warning'}>{user.role.name}</Badge>
                </Td>
                <Td>
                  {session?.user?.email !== user.email && (
                    <form action={async () => {
                      "use server"
                      await deleteUser(user.id)
                    }}>
                      <Button type="submit" variant="danger-link" size="sm">
                        Retirer
                      </Button>
                    </form>
                  )}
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
