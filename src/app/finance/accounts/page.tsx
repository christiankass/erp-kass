import { Badge, Button, Card, Field, Input, PageHeader, Select, SplitLayout, Table, THead, TBody, Tr, Th, Td, EmptyRow, type BadgeTone } from "@/components/ui"
import { getAccounts, createAccount } from "@/app/finance-actions"

const typeLabels: Record<string, string> = {
  ASSET:     'Actif',
  LIABILITY: 'Passif',
  EQUITY:    'Capitaux Propres',
  REVENUE:   'Produits',
  EXPENSE:   'Charges',
}

const typeTones: Record<string, BadgeTone> = {
  ASSET:     'success',
  LIABILITY: 'danger',
  EQUITY:    'info',
  REVENUE:   'info',
  EXPENSE:   'warning',
}

export default async function AccountsPage() {
  const accounts = await getAccounts()

  return (
    <div>
      <PageHeader title="Plan Comptable" subtitle="Structure comptable de votre entreprise" />

      <SplitLayout
        asideWidth="320px"
        aside={
          <Card>
            <h2 className="mb-6 text-[1.1rem] font-bold">Nouveau Compte</h2>
            <form action={createAccount}>
              <Field label="Code comptable *" htmlFor="acc-code" hint="Ex: 411 = Clients, 401 = Fournisseurs">
                <Input id="acc-code" type="text" name="code" placeholder="411" required />
              </Field>
              <Field label="Nom du compte *" htmlFor="acc-name">
                <Input id="acc-name" type="text" name="name" placeholder="Clients" required />
              </Field>
              <Field label="Type de compte" htmlFor="acc-type">
                <Select id="acc-type" name="type">
                  <option value="ASSET">Actif</option>
                  <option value="LIABILITY">Passif</option>
                  <option value="EQUITY">Capitaux Propres</option>
                  <option value="REVENUE">Produits (Revenus)</option>
                  <option value="EXPENSE">Charges (Dépenses)</option>
                </Select>
              </Field>
              <Button type="submit" className="w-full">Ajouter au plan</Button>
            </form>
          </Card>
        }
      >
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">Comptes ({accounts.length})</h2>
          <Table>
            <THead>
              <tr>
                <Th>Code</Th>
                <Th>Nom du Compte</Th>
                <Th>Type</Th>
              </tr>
            </THead>
            <TBody>
              {accounts.map(a => (
                <Tr key={a.id}>
                  <Td><span className="font-mono text-base font-bold text-primary-dark">{a.code}</span></Td>
                  <Td className="font-medium">{a.name}</Td>
                  <Td><Badge tone={typeTones[a.type] || 'warning'}>{typeLabels[a.type] || a.type}</Badge></Td>
                </Tr>
              ))}
              {accounts.length === 0 && <EmptyRow colSpan={3}>Plan comptable vide. Commencez par créer vos comptes ci-contre.</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
