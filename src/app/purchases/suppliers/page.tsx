import { getSuppliers, createSupplier } from "@/app/purchases-actions"
import { Avatar, Button, Card, Input, Label, PageHeader, SplitLayout, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"

export default async function SuppliersPage() {
  const suppliers = await getSuppliers()

  return (
    <div>
      <PageHeader title="Fournisseurs" subtitle="Gérez votre chaîne d'approvisionnement" />

      <SplitLayout
        asideWidth="320px"
        aside={
          <Card>
            <h2 className="mb-6 text-[1.1rem] font-bold">Ajouter un fournisseur</h2>
            <form action={createSupplier} className="flex flex-col gap-4">
              <div>
                <Label htmlFor="sup-name">Nom / Raison sociale *</Label>
                <Input id="sup-name" type="text" name="name" placeholder="Fournisseur SARL" required />
              </div>
              <div>
                <Label htmlFor="sup-email">Email</Label>
                <Input id="sup-email" type="email" name="email" placeholder="contact@fournisseur.com" />
              </div>
              <div>
                <Label htmlFor="sup-phone">Téléphone</Label>
                <Input id="sup-phone" type="tel" name="phone" placeholder="+243 XX XXX XXXX" />
              </div>
              <Button type="submit" className="mt-2 w-full">Ajouter le fournisseur</Button>
            </form>
          </Card>
        }
      >
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">Liste ({suppliers.length})</h2>
          <Table>
            <THead>
              <tr>
                <Th>Fournisseur</Th>
                <Th>Email</Th>
                <Th>Téléphone</Th>
              </tr>
            </THead>
            <TBody>
              {suppliers.map(s => (
                <Tr key={s.id}>
                  <Td className="font-semibold">
                    <div className="flex items-center gap-3">
                      <Avatar name={s.name} className="rounded-lg" />
                      {s.name}
                    </div>
                  </Td>
                  <Td className="text-muted">{s.email || '—'}</Td>
                  <Td className="whitespace-nowrap text-muted">{s.phone || '—'}</Td>
                </Tr>
              ))}
              {suppliers.length === 0 && <EmptyRow colSpan={3}>Aucun fournisseur enregistré.</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
