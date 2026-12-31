import { prisma } from "@/lib/db"
import { getActiveCompanyId } from "@/lib/session"
import { createSubscription } from "@/app/billing-actions"
import ActionForm from "@/components/billing/ActionForm"
import SubscriptionPreview from "@/components/billing/SubscriptionPreview"
import SubscriptionModeFields from "@/components/billing/SubscriptionModeFields"
import { BILLING_INTERVALS, today } from "@/lib/billing"
import { formatMoney } from "@/lib/invoicing"
import { ButtonLink, Card, Field, FieldGrid, Input, PageHeader, Select, Textarea } from "@/components/ui"

export default async function NewSubscriptionPage({ searchParams }: { searchParams: Promise<{ customerId?: string }> }) {
  const { customerId } = await searchParams
  const companyId = await getActiveCompanyId()
  const [company, customers, plans] = companyId ? await Promise.all([
    prisma.company.findUnique({ where: { id: companyId }, select: { currency: true, taxEnabled: true } }),
    prisma.customer.findMany({ where: { companyId }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.subscriptionPlan.findMany({ where: { companyId, active: true }, orderBy: { name: "asc" } }),
  ]) : [null, [], []]
  const currency = company?.currency || "CDF"

  return (
    <div>
      <PageHeader
        back={{ href: "/billing/subscriptions", label: "Retour aux abonnements" }}
        title="Nouvel abonnement"
        subtitle="Payé d'avance : enregistrez le paiement du client, la facture est créée déjà payée et la date du prochain réabonnement s'affiche."
        className="md:mb-6"
      />

      {plans.length === 0 || customers.length === 0 ? (
        <Card>
          <p className="mb-4">Pour créer un abonnement, il faut au moins un client et une formule en vente.</p>
          <div className="flex flex-wrap gap-3">
            {customers.length === 0 && <ButtonLink href="/billing/customers">Ajouter un client</ButtonLink>}
            {plans.length === 0 && <ButtonLink href="/billing/plans">Créer une formule</ButtonLink>}
          </div>
        </Card>
      ) : (
        <ActionForm action={createSubscription} success="Abonnement créé" submitLabel="Créer l'abonnement" redirectBase="/billing/subscriptions" cancelHref="/billing/subscriptions" className="max-w-[760px]">
          <FieldGrid from="sm">
            <Field label="Client *" htmlFor="sub-customer">
              <Select id="sub-customer" name="customerId" required defaultValue={customers.some(c => c.id === customerId) ? customerId : ""}>
                <option value="" disabled>-- Sélectionner un client --</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </Field>
            <Field label="Formule *" htmlFor="sub-plan">
              <Select id="sub-plan" name="planId" required defaultValue="">
                <option value="" disabled>-- Sélectionner une formule --</option>
                {plans.map(p => (
                  <option key={p.id} value={p.id}>{p.name} — {formatMoney(p.price, currency)} HT / {BILLING_INTERVALS[p.interval]?.label.toLowerCase()}</option>
                ))}
              </Select>
            </Field>
            <Field label="Quantité" htmlFor="sub-qty">
              <Input id="sub-qty" name="quantity" type="number" min="1" step="1" defaultValue={1} />
            </Field>
            <Field label={`Prix HT négocié (${currency})`} htmlFor="sub-price">
              <Input id="sub-price" name="unitPrice" type="number" min="0" step="0.01" placeholder="Prix de la formule" />
            </Field>
            <Field label="Date de début *" htmlFor="sub-start">
              <Input id="sub-start" name="startDate" type="date" required defaultValue={today().toISOString().slice(0, 10)} />
            </Field>
            <Field label="Date de fin (facultatif)" htmlFor="sub-end">
              <Input id="sub-end" name="endDate" type="date" />
            </Field>
          </FieldGrid>
          <SubscriptionModeFields />
          <Field label="Notes internes" htmlFor="sub-notes">
            <Textarea id="sub-notes" name="notes" rows={2} className="min-h-0" />
          </Field>
          <SubscriptionPreview
            plans={plans.map(p => ({ id: p.id, price: p.price, taxRate: p.taxRate, interval: p.interval }))}
            currency={currency}
            taxEnabled={company?.taxEnabled !== false}
          />
        </ActionForm>
      )}
    </div>
  )
}
