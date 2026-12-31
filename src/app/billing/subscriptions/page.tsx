import Link from "next/link"
import { getSubscriptions } from "@/app/billing-actions"
import { BILLING_INTERVALS, BILLING_MODES, SUBSCRIPTION_STATUSES, formatDay, today } from "@/lib/billing"
import { formatMoney, invoiceTotals } from "@/lib/invoicing"
import { getBillingSettings } from "@/app/billing-actions"
import DeleteSubscriptionButton from "@/components/billing/DeleteSubscriptionButton"
import SubscriptionStatusActions from "@/components/billing/SubscriptionStatusActions"
import { Badge, ButtonLink, Card, FilterTabs, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"

export default async function SubscriptionsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams
  const [all, settings] = await Promise.all([getSubscriptions(), getBillingSettings()])
  const currency = settings?.currency || "CDF"
  const taxEnabled = settings?.taxEnabled !== false
  const now = today()
  const subs = status ? all.filter(s => s.status === status) : all

  const filters = [{ key: "", label: "Tous" }, ...Object.entries(SUBSCRIPTION_STATUSES).map(([key, v]) => ({ key, label: v.label }))]

  return (
    <div>
      <PageHeader
        title="Abonnements clients"
        subtitle="Payé d'avance : le client paie, vous enregistrez le réabonnement et la facture est créée déjà payée. Facture d'abord : une facture est créée au début de chaque période (« Facturer les échéances »)."
        actions={<ButtonLink href="/billing/subscriptions/new">+ Nouvel abonnement</ButtonLink>}
      />

      <Card>
        <FilterTabs
          items={filters.map(f => ({
            href: f.key ? `/billing/subscriptions?status=${f.key}` : "/billing/subscriptions",
            label: f.label,
            active: (status || "") === f.key,
          }))}
        />

        <Table stackOnMobile="lg">
          <THead>
            <tr><Th>Réf.</Th><Th>Client et formule</Th><Th>Montant par période</Th><Th>Prochaine date</Th><Th>Statut</Th><Th className="text-right">Actions</Th></tr>
          </THead>
          <TBody>
            {subs.map(sub => {
              const s = SUBSCRIPTION_STATUSES[sub.status] || { label: sub.status, tone: "info" as const }
              const deleteButton = (
                <DeleteSubscriptionButton
                  subscriptionId={sub.id}
                  reference={sub.reference}
                  customerName={sub.customer.name}
                  invoiceCount={sub._count.invoices}
                  ongoing={sub.status === "ACTIVE" || sub.status === "PAUSED"}
                  compact
                />
              )
              const amount = invoiceTotals([{ quantity: sub.quantity, unitPrice: sub.unitPrice, taxRate: taxEnabled ? sub.taxRate : 0 }])
              const prepaid = sub.billingMode === "PREPAID"
              const toBill = sub.status === "ACTIVE" && sub.nextBillingDate !== null && sub.nextBillingDate <= now
              return (
                <Tr key={sub.id}>
                  <Td className="font-bold whitespace-nowrap">
                    <Link href={`/billing/subscriptions/${sub.id}`} className="text-primary no-underline hover:text-primary-dark">{sub.reference}</Link>
                  </Td>
                  <Td>
                    <span className="font-semibold">{sub.customer.name}</span>
                    <span className="block text-[0.8rem] text-muted">{sub.planName} · {BILLING_INTERVALS[sub.interval]?.label} · {BILLING_MODES[sub.billingMode === "PREPAID" ? "PREPAID" : "POSTPAID"].label}</span>
                  </Td>
                  <Td className="font-semibold">
                    {formatMoney(amount.total, currency)}{amount.taxTotal > 0 && <span className="text-[0.8rem] font-normal text-muted"> TTC</span>}
                    <span className="block text-[0.8rem] font-normal text-muted">
                      {sub.quantity > 1 ? `${sub.quantity} × ${formatMoney(sub.unitPrice, currency)}` : formatMoney(amount.subtotal, currency)}{amount.taxTotal > 0 && " HT"}
                    </span>
                  </Td>
                  <Td className="whitespace-nowrap">
                    <span className="block text-[0.8rem] text-muted">{prepaid ? "Réabonnement" : "Facture"}</span>
                    {formatDay(sub.nextBillingDate)}
                    {toBill && <Badge tone={prepaid ? "danger" : "warning"} className="ml-2">{prepaid ? "À renouveler" : "À facturer"}</Badge>}
                  </Td>
                  <Td><Badge tone={s.tone}>{s.label}</Badge></Td>
                  <Td className="text-right">
                    <div className="flex flex-wrap items-center justify-end gap-2 lg:flex-nowrap">
                      <SubscriptionStatusActions id={sub.id} status={sub.status} compact />
                      {deleteButton}
                    </div>
                  </Td>
                </Tr>
              )
            })}
            {subs.length === 0 && <EmptyRow colSpan={6}>Aucun abonnement.</EmptyRow>}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
