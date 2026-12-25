import { getLocations, createLocation, deleteLocation } from "@/app/inventory-actions"
import { Badge, Button, Card, Input, Label, PageHeader, Select, SplitLayout, Table, THead, TBody, Tr, Th, Td, EmptyRow, type BadgeTone } from "@/components/ui"

export default async function LocationsPage() {
  const locations = await getLocations()

  const typeLabels: Record<string, string> = {
    'WAREHOUSE': 'Entrepôt',
    'DEPOT': 'Dépôt',
    'STORE': 'Boutique',
    'PHARMACY': 'Pharmacie'
  }

  const typeColors: Record<string, BadgeTone> = {
    'WAREHOUSE': 'purple',
    'DEPOT': 'warning',
    'STORE': 'success',
    'PHARMACY': 'info'
  }

  return (
    <div>
      <PageHeader title="Lieux de Stockage" subtitle="Gérez vos entrepôts, boutiques et pharmacies" />

      <SplitLayout
        asideWidth="350px"
        aside={
          <Card>
            <h2 className="mb-6 text-[1.1rem] font-bold">Ajouter un lieu</h2>
            <form action={createLocation} className="flex flex-col gap-4">
              <div>
                <Label htmlFor="loc-name">Nom du lieu</Label>
                <Input id="loc-name" type="text" name="name" placeholder="ex: Entrepôt Principal" required />
              </div>
              <div>
                <Label htmlFor="loc-type">Type d&apos;emplacement</Label>
                <Select id="loc-type" name="type" required>
                <option value="WAREHOUSE">Entrepôt</option>
                <option value="DEPOT">Dépôt (Stockage intermédiaire)</option>
                <option value="STORE">Boutique</option>
                <option value="PHARMACY">Pharmacie</option>
              </Select>
              </div>
              <div>
                <Label htmlFor="loc-address">Adresse (Optionnel)</Label>
                <Input id="loc-address" type="text" name="address" placeholder="Adresse complète..." />
              </div>
              <Button type="submit" className="mt-2 w-full">Enregistrer l&apos;emplacement</Button>
            </form>
          </Card>
        }
      >
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">Emplacements enregistrés</h2>
          <Table>
            <THead>
              <tr>
                <Th>Nom du lieu</Th>
                <Th>Type</Th>
                <Th>Adresse</Th>
                <Th className="text-right">Action</Th>
              </tr>
            </THead>
            <TBody>
              {locations.map(loc => (
                <Tr key={loc.id}>
                  <Td className="font-semibold">{loc.name}</Td>
                  <Td><Badge tone={typeColors[loc.type] || 'purple'}>{typeLabels[loc.type] || loc.type}</Badge></Td>
                  <Td className="text-muted">{loc.address || '—'}</Td>
                  <Td className="text-right">
                    <form action={async () => { "use server"; await deleteLocation(loc.id) }}>
                      <Button type="submit" variant="danger-ghost" size="sm">Supprimer</Button>
                    </form>
                  </Td>
                </Tr>
              ))}
              {locations.length === 0 && <EmptyRow colSpan={4}>Aucun lieu de stockage configuré.</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
