import { createBillingCustomer, getBillingCustomers, getBillingSettings } from "@/app/billing-actions"
import ActionForm from "@/components/billing/ActionForm"
import { formatMoney, round2 } from "@/lib/invoicing"
import { ButtonLink, Card, Field, Input, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { cn } from "@/lib/cn"

export default async function BillingCustomersPage() {
  const [customers, settings] = await Promise.all([getBillingCustomers(), getBillingSettings()])
  const currency = settings?.currency || "CDF"

  return (
    <div>
      <PageHeader title="Clients" subtitle="Vos clients, leurs abonnements actifs et ce qu'ils vous doivent." />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(300px,1fr)_2fr]">
        <ActionForm action={createBillingCustomer} success="Client ajouté" submitLabel="Ajouter le client">
          <h2 className="mb-4 text-[1.1rem] font-bold">Nouveau client</h2>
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

        <Card className="min-w-0">
          <h2 className="mb-4 text-[1.1rem] font-bold">Clients ({customers.length})</h2>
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
                      <ButtonLink href={`/billing/subscriptions/new?customerId=${c.id}`} variant="outline" size="sm">+ Abonnement</ButtonLink>
                    </Td>
                  </Tr>
                )
              })}
              {customers.length === 0 && <EmptyRow colSpan={6}>Aucun client.</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </div>
    </div>
  )
}
