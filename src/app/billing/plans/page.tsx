import { createPlan, getBillingSettings, getPlans } from "@/app/billing-actions"
import ActionForm from "@/components/billing/ActionForm"
import PlanActions from "@/components/billing/PlanActions"
import { BILLING_INTERVALS } from "@/lib/billing"
import { formatMoney, invoiceTotals } from "@/lib/invoicing"
import { Badge, Card, CreateDialog, Field, FieldGrid, Input, PageHeader, Select, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { cn } from "@/lib/cn"

export default async function PlansPage() {
  const [plans, settings] = await Promise.all([getPlans(), getBillingSettings()])
  const currency = settings?.currency || "CDF"

  return (
    <div>
      <PageHeader
        title="Formules d'abonnement" subtitle="Les offres que vous vendez par abonnement : prix HT, TVA et périodicité de facturation."
        actions={
          <CreateDialog label="Nouvelle formule">
            <ActionForm action={createPlan} success="Formule créée" bare submitLabel="Créer la formule">
              <Field label="Nom *" htmlFor="plan-name">
                <Input id="plan-name" name="name" required placeholder="Ex. Maintenance informatique" />
              </Field>
              <Field label="Description" htmlFor="plan-description">
                <Input id="plan-description" name="description" />
              </Field>
              <FieldGrid from="sm">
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
              </FieldGrid>
              <Field label="Périodicité *" htmlFor="plan-interval">
                <Select id="plan-interval" name="interval" defaultValue="MONTHLY">
                  {Object.entries(BILLING_INTERVALS).map(([key, v]) => <option key={key} value={key}>{v.label}</option>)}
                </Select>
              </Field>
            </ActionForm>
          </CreateDialog>
        }
      />

      <Card>
        <h2 className="mb-4 text-[1.1rem] font-bold">Formules ({plans.length})</h2>
        <Table>
          <THead>
            <tr><Th>Formule</Th><Th>Périodicité</Th><Th>Prix par période</Th><Th>Abonnés</Th><Th className="text-right">Actions</Th></tr>
          </THead>
          <TBody>
            {plans.map(plan => {
              const activeCount = plan.subscriptions.filter(s => s.status === "ACTIVE").length
              const actions = (
                <PlanActions
                  plan={plan}
                  subscriptionCount={plan.subscriptions.length}
                  ongoingCount={plan.subscriptions.filter(s => s.status === "ACTIVE" || s.status === "PAUSED").length}
                  currency={currency}
                  taxEnabled={settings?.taxEnabled !== false}
                />
              )
              return (
              <Tr key={plan.id} className={cn(!plan.active && "bg-slate-50/60")}>
                <Td className={cn("font-semibold", !plan.active && "text-muted")}>
                  <span className="flex flex-wrap items-center gap-2">
                    {plan.name}
                    <Badge tone={plan.active ? "success" : "info"}>{plan.active ? "En vente" : "Archivée"}</Badge>
                  </span>
                  {plan.description && <span className="block text-[0.8rem] font-normal text-muted">{plan.description}</span>}
                </Td>
                <Td>{BILLING_INTERVALS[plan.interval]?.label || plan.interval}</Td>
                <Td className="whitespace-nowrap">
                  {settings?.taxEnabled !== false && plan.taxRate > 0 ? (
                    <>
                      {formatMoney(invoiceTotals([{ quantity: 1, unitPrice: plan.price, taxRate: plan.taxRate }]).total, currency)} <span className="text-[0.8rem] text-muted">TTC</span>
                      <span className="block text-[0.8rem] text-muted">{formatMoney(plan.price, currency)} HT · TVA {plan.taxRate} %</span>
                    </>
                  ) : formatMoney(plan.price, currency)}
                </Td>
                <Td className="whitespace-nowrap">
                  {activeCount} actif{activeCount > 1 ? "s" : ""}
                  {plan.subscriptions.length > activeCount && <span className="block text-[0.8rem] text-muted">{plan.subscriptions.length} au total</span>}
                </Td>
                <Td>{actions}</Td>
              </Tr>
              )
            })}
            {plans.length === 0 && <EmptyRow colSpan={5}>Aucune formule. Créez-en une pour commencer à vendre des abonnements.</EmptyRow>}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
