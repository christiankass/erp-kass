import Link from "next/link"
import { getBillingPayments, getBillingSettings, getRenewableSubscriptions, renewSubscriptionForm } from "@/app/billing-actions"
import ActionForm from "@/components/billing/ActionForm"
import RenewFields from "@/components/billing/RenewFields"
import { formatDay, toRenewable, today } from "@/lib/billing"
import { PAYMENT_METHODS, formatMoney, round2 } from "@/lib/invoicing"
import { matchesSearch } from "@/lib/search"
import { cn } from "@/lib/cn"
import { Badge, ButtonLink, Card, CreateDialog, FilterTabs, Metric, MetricGrid, PageHeader, SearchInput, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"

export default async function BillingPaymentsPage({ searchParams }: { searchParams: Promise<{ method?: string; q?: string }> }) {
  const { method = "", q = "" } = await searchParams
  const [payments, renewable, settings] = await Promise.all([getBillingPayments(), getRenewableSubscriptions(), getBillingSettings()])
  const currency = settings?.currency || "CDF"
  const taxEnabled = settings?.taxEnabled !== false

  const now = today()
  const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
  const active = payments.filter(p => !p.cancelledAt)
  const monthTotal = round2(active.filter(p => p.date >= startOfMonth).reduce((s, p) => s + p.amount, 0))
  const monthCount = active.filter(p => p.date >= startOfMonth).length
  const expired = renewable.filter(s => s.nextBillingDate && s.nextBillingDate <= now).length

  const byMethod = method ? payments.filter(p => p.method === method) : payments
  const shown = byMethod.filter(p => matchesSearch(q, [
    p.invoice.customer?.name, p.invoice.customer?.phone, p.invoice.reference, p.invoice.subscription?.reference, p.reference, String(p.amount),
  ]))
  const query = q.trim() ? `q=${encodeURIComponent(q.trim())}` : ""
  const filters = [{ key: "", label: "Tous" }, ...Object.entries(PAYMENT_METHODS).map(([key, label]) => ({ key, label }))]

  return (
    <div>
      <PageHeader
        title="Paiements"
        subtitle="Les paiements reçus de vos clients. Pour un abonnement payé d'avance, enregistrez le réabonnement : la facture est créée déjà payée."
        actions={renewable.length > 0 ? (
          <CreateDialog label="Enregistrer un réabonnement">
            <ActionForm action={renewSubscriptionForm} success="Réabonnement enregistré" bare submitLabel="Encaisser et créer la facture" redirectBase="/billing/invoices">
              <RenewFields subscriptions={renewable.map(s => toRenewable(s, taxEnabled))} currency={currency} />
            </ActionForm>
          </CreateDialog>
        ) : (
          <ButtonLink href="/billing/subscriptions/new">+ Nouvel abonnement</ButtonLink>
        )}
      />

      <MetricGrid className="grid-cols-2">
        <Metric label="Encaissé ce mois" value={formatMoney(monthTotal, currency)} />
        <Metric label="Paiements ce mois" value={monthCount} />
        <Metric label="Réabonnements en retard" value={expired} valueClassName={expired > 0 ? "text-red-700" : undefined} className="col-span-2 sm:col-span-1" />
      </MetricGrid>

      <Card>
        <FilterTabs
          items={filters.map(f => ({
            href: f.key ? `/billing/payments?method=${f.key}${query && `&${query}`}` : `/billing/payments${query && `?${query}`}`,
            label: f.label,
            active: method === f.key,
          }))}
        />
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-bold">Historique ({query ? `${shown.length} / ${byMethod.length}` : shown.length})</h2>
          <SearchInput defaultValue={q} placeholder="Client, facture, abonnement, référence…" className="sm:max-w-sm" />
        </div>
        <Table>
          <THead>
            <tr><Th>Date</Th><Th>Client</Th><Th>Facture</Th><Th>Mode</Th><Th>Référence</Th><Th>Montant</Th></tr>
          </THead>
          <TBody>
            {shown.map(p => (
              <Tr key={p.id} className={cn(p.cancelledAt && "text-muted")}>
                <Td className="whitespace-nowrap">{formatDay(p.date)}</Td>
                <Td>
                  <span className="font-semibold">{p.invoice.customer?.name || "Client inconnu"}</span>
                  {p.invoice.subscription && (
                    <span className="block text-[0.8rem] text-muted">
                      <Link href={`/billing/subscriptions/${p.invoice.subscription.id}`} className="text-primary no-underline hover:text-primary-dark">{p.invoice.subscription.reference}</Link>
                      {" · "}{p.invoice.subscription.planName}
                      {p.invoice.periodStart && p.invoice.periodEnd && <> · du {formatDay(p.invoice.periodStart)} au {formatDay(p.invoice.periodEnd)}</>}
                    </span>
                  )}
                </Td>
                <Td className="whitespace-nowrap">
                  <Link href={`/billing/invoices/${p.invoice.id}`} className="font-semibold text-primary no-underline hover:text-primary-dark">{p.invoice.reference}</Link>
                </Td>
                <Td className="whitespace-nowrap">{PAYMENT_METHODS[p.method] || p.method}</Td>
                <Td className="wrap-break-word">{p.reference || "—"}</Td>
                <Td className="whitespace-nowrap">
                  <span className={cn("font-semibold", p.cancelledAt && "line-through")}>{formatMoney(p.amount, p.invoice.currency)}</span>
                  {p.cancelledAt && <Badge tone="danger" className="ml-2">Annulé</Badge>}
                </Td>
              </Tr>
            ))}
            {shown.length === 0 && <EmptyRow colSpan={6}>{payments.length === 0 ? "Aucun paiement reçu pour l'instant." : "Aucun paiement ne correspond."}</EmptyRow>}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
