import { getAllRoles } from "@/app/settings-actions"
import { Shield, Key } from "lucide-react"
import { Badge, ButtonLink, Card, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"

export default async function RolesPage() {
  const roles = await getAllRoles()

  return (
    <div>
      <PageHeader title="Gestion des Rôles & Permissions" subtitle="Configurez les accès granulaires pour chaque type d'utilisateur" />

      <Card>
        <div className="mb-6 flex items-center gap-3">
          <Shield size={24} className="text-primary" />
          <h2 className="text-xl font-bold">Rôles Disponibles ({roles.length})</h2>
        </div>

        <Table>
          <THead>
            <tr>
              <Th>Nom du Rôle</Th>
              <Th>Utilisateurs Assignés</Th>
              <Th>Actions</Th>
            </tr>
          </THead>
          <TBody>
            {roles.map(role => (
              <Tr key={role.id}>
                <Td className="font-semibold">{role.name}</Td>
                <Td><Badge tone="info">{role._count.users} utilisateurs</Badge></Td>
                <Td>
                  <ButtonLink href={`/settings/roles/${role.id}`} variant="outline" size="sm">
                    <Key size={14} /> Gérer les Permissions
                  </ButtonLink>
                </Td>
              </Tr>
            ))}
            {roles.length === 0 && <EmptyRow colSpan={3}>Aucun rôle configuré.</EmptyRow>}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
