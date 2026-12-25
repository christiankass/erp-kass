import { createPlan, getBillingSettings, getPlans, setPlanActive } from "@/app/billing-actions"
import ActionForm from "@/components/billing/ActionForm"
import ActionButton from "@/components/billing/ActionButton"
import { BILLING_INTERVALS } from "@/lib/billing"
import { formatMoney } from "@/lib/invoicing"
import { Badge, Card, Field, Input, PageHeader, Select, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { cn } from "@/lib/cn"

export default async function PlansPage() {
  const [plans, settings] = await Promise.all([getPlans(), getBillingSettings()])
  const currency = settings?.currency || "CDF"

  return (
    <div>
      <PageHeader title="Formules d'abonnement" subtitle="Les offres que vous vendez par abonnement : prix HT, TVA et périodicité de facturation." />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(300px,1fr)_2fr]">
        <ActionForm action={createPlan} success="Formule créée" submitLabel="Créer la formule">
          <h2 className="mb-4 text-[1.1rem] font-bold">Nouvelle formule</h2>
          <Field label="Nom *" htmlFor="plan-name">
            <Input id="plan-name" name="name" required placeholder="Ex. Maintenance informatique" />
          </Field>
          <Field label="Description" htmlFor="plan-description">
            <Input id="plan-description" name="description" />
          </Field>
          <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            <Field label={`Prix HT par période (${currency}) *`} htmlFor="plan-price">
              <Input id="plan-price" name="price" type="number" min="0" step="0.01" required />
            </Field>
            {settings?.taxEnabled === false ? (
              <Field label="TVA (%)" htmlFor="plan-tax" hint="TVA désactivée dans les paramètres">
                <input type="hidden" name="taxRate" value="0" />
                <Input id="plan-tax" type="number" value={0} disabled readOnly />
              </Field>
            ) : (
              <Field label="TVA (%)" htmlFor="plan-tax">
                <Input id="plan-tax" name="taxRate" type="number" min="0" max="100" step="0.01" defaultValue={settings?.defaultTaxRate ?? 16} />
              </Field>
            )}
          </div>
          <Field label="Périodicité *" htmlFor="plan-interval">
            <Select id="plan-interval" name="interval" defaultValue="MONTHLY">
              {Object.entries(BILLING_INTERVALS).map(([key, v]) => <option key={key} value={key}>{v.label}</option>)}
            </Select>
          </Field>
        </ActionForm>

        <Card className="min-w-0">
          <h2 className="mb-4 text-[1.1rem] font-bold">Formules ({plans.length})</h2>
          <Table>
            <THead>
              <tr><Th>Formule</Th><Th>Périodicité</Th><Th>Prix HT</Th><Th>TVA</Th><Th>Abonnés actifs</Th><Th>Statut</Th><Th></Th></tr>
            </THead>
            <TBody>
              {plans.map(plan => (
                <Tr key={plan.id} className={cn(!plan.active && "opacity-60")}>
                  <Td className="font-semibold">
                    {plan.name}
                    {plan.description && <span className="block text-[0.8rem] font-normal text-muted">{plan.description}</span>}
                  </Td>
                  <Td>{BILLING_INTERVALS[plan.interval]?.label || plan.interval}</Td>
                  <Td className="whitespace-nowrap">{formatMoney(plan.price, currency)}</Td>
                  <Td className="whitespace-nowrap">{plan.taxRate} %</Td>
                  <Td>{plan._count.subscriptions}</Td>
                  <Td><Badge tone={plan.active ? "success" : "info"}>{plan.active ? "En vente" : "Archivée"}</Badge></Td>
                  <Td>
                    <ActionButton action={setPlanActive.bind(null, plan.id, !plan.active)} success={plan.active ? "Formule archivée" : "Formule remise en vente"} size="sm">
                      {plan.active ? "Archiver" : "Réactiver"}
                    </ActionButton>
                  </Td>
                </Tr>
              ))}
              {plans.length === 0 && <EmptyRow colSpan={7}>Aucune formule. Créez-en une pour commencer à vendre des abonnements.</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </div>
    </div>
  )
}
