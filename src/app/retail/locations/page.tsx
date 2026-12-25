import { getLocations, createLocation, deleteLocation } from "@/app/inventory-actions"
import { Badge, Button, Card, Input, Label, PageHeader, Select, SplitLayout, Table, THead, TBody, Tr, Th, Td, EmptyRow, type BadgeTone } from "@/components/ui"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function RetailLocationsPage() {
  const allLocations = await getLocations()
  // Ne garder que les Boutiques et les Dépôts
  const locations = allLocations.filter(loc => loc.type === 'STORE' || loc.type === 'DEPOT')
  const { dict } = await getDictionary()

  const typeLabels: Record<string, string> = {
    'DEPOT': dict.retail.typeDepot,
    'STORE': dict.retail.typeStore
  }

  const typeColors: Record<string, BadgeTone> = {
    'DEPOT': 'warning',
    'STORE': 'success'
  }

  return (
    <div>
      <PageHeader title={dict.retail.locationsTitle} subtitle={dict.retail.locationsSubtitle} />

      <SplitLayout
        asideWidth="350px"
        aside={
          <Card>
            <h2 className="mb-6 text-[1.1rem] font-bold">{dict.retail.addLocation}</h2>
            <form action={createLocation} className="flex flex-col gap-4">
              <div>
                <Label htmlFor="loc-name">{dict.retail.formLocationName}</Label>
                <Input id="loc-name" type="text" name="name" placeholder={dict.retail.phLocationName} required />
              </div>
              <div>
                <Label htmlFor="loc-type">{dict.retail.formLocationType}</Label>
                <Select id="loc-type" name="type" required>
                <option value="STORE">{dict.retail.typeStoreSelect}</option>
                <option value="DEPOT">{dict.retail.typeDepotSelect}</option>
              </Select>
              </div>
              <div>
                <Label htmlFor="loc-address">{dict.retail.formAddress}</Label>
                <Input id="loc-address" type="text" name="address" placeholder={dict.retail.phAddress} />
              </div>
              <Button type="submit" className="mt-2 w-full">{dict.retail.btnSaveLocation}</Button>
            </form>
          </Card>
        }
      >
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">{dict.retail.savedLocations}</h2>
          <Table>
            <THead>
              <tr>
                <Th>{dict.retail.tableLocationName}</Th>
                <Th>{dict.retail.tableType}</Th>
                <Th>{dict.retail.tableAddress}</Th>
                <Th className="text-right">{dict.retail.tableAction}</Th>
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
                      <Button type="submit" variant="danger-ghost" size="sm">{dict.retail.btnDelete}</Button>
                    </form>
                  </Td>
                </Tr>
              ))}
              {locations.length === 0 && <EmptyRow colSpan={4}>{dict.retail.noLocations}</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
