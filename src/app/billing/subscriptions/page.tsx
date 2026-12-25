import Link from "next/link"
import { getSubscriptions } from "@/app/billing-actions"
import { BILLING_INTERVALS, SUBSCRIPTION_STATUSES, formatDay } from "@/lib/billing"
import { formatMoney, round2 } from "@/lib/invoicing"
import { getBillingSettings } from "@/app/billing-actions"
import DeleteSubscriptionButton from "@/components/billing/DeleteSubscriptionButton"
import { Badge, ButtonLink, Card, FilterTabs, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"

export default async function SubscriptionsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams
  const [all, settings] = await Promise.all([getSubscriptions(), getBillingSettings()])
  const currency = settings?.currency || "CDF"
  const subs = status ? all.filter(s => s.status === status) : all

  const filters = [{ key: "", label: "Tous" }, ...Object.entries(SUBSCRIPTION_STATUSES).map(([key, v]) => ({ key, label: v.label }))]

  return (
    <div>
      <PageHeader
        title="Abonnements clients"
        subtitle="Chaque abonnement génère une facture au début de chaque période."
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

        <Table>
          <THead>
            <tr><Th>Réf.</Th><Th>Client</Th><Th>Formule</Th><Th>Montant HT / période</Th><Th>Prochaine facture</Th><Th>Statut</Th><Th className="hidden text-right md:table-cell">Actions</Th></tr>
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
              return (
                <Tr key={sub.id}>
                  <Td className="font-bold whitespace-nowrap">
                    <Link href={`/billing/subscriptions/${sub.id}`} className="text-primary no-underline hover:text-primary-dark">{sub.reference}</Link>
                    {/* Sur téléphone, le bouton passe sous la référence pour rester visible sans faire défiler le tableau */}
                    <div className="mt-2 md:hidden">{deleteButton}</div>
                  </Td>
                  <Td>{sub.customer.name}</Td>
                  <Td>{sub.planName} <span className="text-[0.8rem] text-muted">· {BILLING_INTERVALS[sub.interval]?.label}</span></Td>
                  <Td className="font-semibold">
                    {formatMoney(round2(sub.quantity * sub.unitPrice), currency)}
                    {sub.quantity > 1 && <span className="text-[0.8rem] font-normal text-muted"> ({sub.quantity} × {formatMoney(sub.unitPrice, currency)})</span>}
                  </Td>
                  <Td className="whitespace-nowrap">{formatDay(sub.nextBillingDate)}</Td>
                  <Td><Badge tone={s.tone}>{s.label}</Badge></Td>
                  <Td className="hidden text-right md:table-cell">{deleteButton}</Td>
                </Tr>
              )
            })}
            {subs.length === 0 && <EmptyRow colSpan={7}>Aucun abonnement.</EmptyRow>}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
