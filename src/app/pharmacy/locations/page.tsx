import { getLocations, createLocation, deleteLocation } from "@/app/inventory-actions"
import { Badge, Button, Card, Input, Label, PageHeader, Select, SplitLayout, Table, THead, TBody, Tr, Th, Td, EmptyRow, type BadgeTone } from "@/components/ui"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function PharmacyLocationsPage() {
  const allLocations = await getLocations()
  // Ne garder que les Pharmacies et les Dépôts
  const locations = allLocations.filter(loc => loc.type === 'PHARMACY' || loc.type === 'DEPOT')
  const { dict } = await getDictionary()

  const typeLabels: Record<string, string> = {
    'DEPOT': dict.pharmacy.typeDepot,
    'PHARMACY': dict.pharmacy.typePharmacy
  }

  const typeColors: Record<string, BadgeTone> = {
    'DEPOT': 'warning',
    'PHARMACY': 'info'
  }

  return (
    <div>
      <PageHeader title={dict.pharmacy.locationsTitle} subtitle={dict.pharmacy.locationsSubtitle} />

      <SplitLayout
        asideWidth="350px"
        aside={
          <Card>
            <h2 className="mb-6 text-[1.1rem] font-bold">{dict.pharmacy.addLocation}</h2>
            <form action={createLocation} className="flex flex-col gap-4">
              <div>
                <Label htmlFor="loc-name">{dict.pharmacy.formLocationName}</Label>
                <Input id="loc-name" type="text" name="name" placeholder={dict.pharmacy.phLocationName} required />
              </div>
              <div>
                <Label htmlFor="loc-type">{dict.pharmacy.formLocationType}</Label>
                <Select id="loc-type" name="type" required>
                <option value="PHARMACY">{dict.pharmacy.typePharmacySelect}</option>
                <option value="DEPOT">{dict.pharmacy.typeDepotSelect}</option>
              </Select>
              </div>
              <div>
                <Label htmlFor="loc-address">{dict.pharmacy.formAddress}</Label>
                <Input id="loc-address" type="text" name="address" placeholder={dict.pharmacy.phAddress} />
              </div>
              <Button type="submit" className="mt-2 w-full">{dict.pharmacy.btnSaveLocation}</Button>
            </form>
          </Card>
        }
      >
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">{dict.pharmacy.savedLocations}</h2>
          <Table>
            <THead>
              <tr>
                <Th>{dict.pharmacy.tableLocationName}</Th>
                <Th>{dict.pharmacy.tableType}</Th>
                <Th>{dict.pharmacy.tableAddress}</Th>
                <Th className="text-right">{dict.pharmacy.tableAction}</Th>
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
                      <Button type="submit" variant="danger-ghost" size="sm">{dict.pharmacy.btnDelete}</Button>
                    </form>
                  </Td>
                </Tr>
              ))}
              {locations.length === 0 && <EmptyRow colSpan={4}>{dict.pharmacy.noLocations}</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
