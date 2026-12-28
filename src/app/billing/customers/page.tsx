import { createBillingCustomer, getBillingCustomers, getBillingSettings } from "@/app/billing-actions"
import ActionForm from "@/components/billing/ActionForm"
import { formatMoney, round2 } from "@/lib/invoicing"
import { ButtonLink, Card, CreateDialog, Field, Input, PageHeader, SearchInput, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { matchesSearch } from "@/lib/search"
import { cn } from "@/lib/cn"
import EditCustomerButton from "@/components/customers/EditCustomerButton"

export default async function BillingCustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams
  const [allCustomers, settings] = await Promise.all([getBillingCustomers(), getBillingSettings()])
  const currency = settings?.currency || "CDF"
  const customers = allCustomers.filter(c => matchesSearch(q, [c.name, c.phone, c.email]))

  return (
    <div>
      <PageHeader
        title="Clients" subtitle="Vos clients, leurs abonnements actifs et ce qu'ils vous doivent."
        actions={
          <CreateDialog label="Nouveau client">
            <ActionForm action={createBillingCustomer} success="Client ajouté" bare submitLabel="Ajouter le client">
              <Field label="Nom ou raison sociale *" htmlFor="bc-name">
                <Input id="bc-name" name="name" required />
              </Field>
              <Field label="Téléphone" htmlFor="bc-phone">
                <Input id="bc-phone" name="phone" type="tel" placeholder="+243 …" />
              </Field>
              <Field label="E-mail" htmlFor="bc-email">
                <Input id="bc-email" name="email" type="email" />
              </Field>
            </ActionForm>
          </CreateDialog>
        }
      />

      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-[1.1rem] font-bold">
            Clients ({q ? `${customers.length} sur ${allCustomers.length}` : allCustomers.length})
          </h2>
          <SearchInput defaultValue={q} placeholder="Rechercher par nom, téléphone ou e-mail…" className="sm:max-w-sm" />
        </div>
        <Table>
          <THead>
            <tr><Th>Client</Th><Th>Téléphone</Th><Th>E-mail</Th><Th>Abonnements actifs</Th><Th>Reste à payer</Th><Th></Th></tr>
          </THead>
          <TBody>
            {customers.map(c => {
              const balance = round2(c.invoices.reduce((s, i) => s + i.total - i.amountPaid, 0))
              return (
                <Tr key={c.id}>
                  <Td className="font-semibold">{c.name}</Td>
                  <Td className="whitespace-nowrap">{c.phone || "—"}</Td>
                  <Td>{c.email || "—"}</Td>
                  <Td>{c.subscriptions.length}</Td>
                  <Td className={cn("whitespace-nowrap", balance > 0 && "font-bold")}>{formatMoney(balance, currency)}</Td>
                  <Td>
                    <div className="flex flex-wrap justify-end gap-2">
                      <EditCustomerButton customer={c} size="sm" />
                      <ButtonLink href={`/billing/subscriptions/new?customerId=${c.id}`} variant="outline" size="sm">+ Abonnement</ButtonLink>
                    </div>
                  </Td>
                </Tr>
              )
            })}
            {customers.length === 0 && (
              <EmptyRow colSpan={6}>{q && allCustomers.length > 0 ? `Aucun client ne correspond à « ${q} ».` : "Aucun client."}</EmptyRow>
            )}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
