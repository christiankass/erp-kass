import Link from "next/link"
import { notFound } from "next/navigation"
import { billSubscriptionNow, getBillingSettings, getSubscriptionById } from "@/app/billing-actions"
import ActionButton from "@/components/billing/ActionButton"
import DeleteSubscriptionButton from "@/components/billing/DeleteSubscriptionButton"
import SubscriptionStatusActions from "@/components/billing/SubscriptionStatusActions"
import { BILLING_INTERVALS, SUBSCRIPTION_STATUSES, addDays, billingPeriod, formatDay, today } from "@/lib/billing"
import { INVOICE_STATUSES, formatMoney, invoiceTotals, round2 } from "@/lib/invoicing"
import { Alert, Badge, Card, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"

export default async function SubscriptionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [sub, settings] = await Promise.all([getSubscriptionById(id), getBillingSettings()])
  if (!sub) notFound()

  const status = SUBSCRIPTION_STATUSES[sub.status] || { label: sub.status, tone: "info" as const }
  const totals = invoiceTotals([{ quantity: sub.quantity, unitPrice: sub.unitPrice, taxRate: sub.taxRate }])
  const currency = sub.invoices[0]?.currency || settings?.currency || "CDF"
  const money = (n: number) => formatMoney(n, currency)
  const next = sub.status === "ACTIVE" && sub.nextBillingDate ? billingPeriod(sub.startDate, sub.interval, sub.cyclesDone) : null
  // Même calcul que billNextPeriod : facturée au début de la période (ou aujourd'hui si elle a commencé), plus le délai
  const nextDue = next ? addDays(next.start > today() ? next.start : today(), sub.paymentTermDays) : null
  const open = sub.invoices.filter(i => i.status === "SENT" || i.status === "PARTIALLY_PAID")
  const due = round2(open.reduce((s, i) => s + i.total - i.amountPaid, 0))

  const info: [string, React.ReactNode][] = [
    ["Client", sub.customer.name],
    ["Formule", `${sub.planName} · ${BILLING_INTERVALS[sub.interval]?.label}`],
    ["Montant par période", <>{money(totals.total)} TTC <span className="text-[0.8rem] text-muted">({sub.quantity} × {money(sub.unitPrice)} HT, TVA {sub.taxRate} %)</span></>],
    ["Début", formatDay(sub.startDate)],
    ["Date de fin", sub.endDate ? formatDay(sub.endDate) : "Sans date de fin"],
    ["Prochaine facture", next
      ? <>{formatDay(next.start)} <span className="text-[0.8rem] text-muted">(période du {formatDay(next.start)} au {formatDay(next.end)}, échéance le {formatDay(nextDue)})</span></>
      : sub.status === "ACTIVE" && sub.endDate
        ? <>Aucune <span className="text-[0.8rem] text-muted">(dernière période déjà facturée, fin le {formatDay(sub.endDate)})</span></>
        : "—"],
    ["Délai de paiement", sub.paymentTermDays === 0
      ? "À payer le jour de la facturation"
      : `${sub.paymentTermDays} jours après la date de facturation`],
    ["Validation des factures", sub.autoIssue ? "Automatique" : "Manuelle (brouillons)"],
    ["Reste à payer", money(due)],
  ]

  return (
    <div>
      <PageHeader
        back={{ href: "/billing/subscriptions", label: "Retour aux abonnements" }}
        title={<span className="inline-flex flex-wrap items-center gap-3">Abonnement {sub.reference} <Badge tone={status.tone} className="text-[0.8rem]">{status.label}</Badge></span>}
        subtitle={sub.notes ? <span className="whitespace-pre-line">{sub.notes}</span> : undefined}
        className="md:mb-6"
        actions={<>
          {next && (
            <ActionButton action={billSubscriptionNow.bind(null, sub.id)} success="Facture générée" variant="primary"
              confirmTitle="Facturer la prochaine période" confirmLabel="Facturer maintenant"
              confirmText={`La facture de la période du ${formatDay(next.start)} au ${formatDay(next.end)} va être générée maintenant.`}>
              Facturer la prochaine période
            </ActionButton>
          )}
          <SubscriptionStatusActions id={sub.id} status={sub.status} />
          <DeleteSubscriptionButton
            subscriptionId={sub.id}
            reference={sub.reference}
            customerName={sub.customer.name}
            invoiceCount={sub.invoices.length}
            ongoing={sub.status === "ACTIVE" || sub.status === "PAUSED"}
            redirectTo="/billing/subscriptions"
          />
        </>}
      />

      {(sub.status === "ENDED" || sub.status === "CANCELLED") && (
        <Alert className="mb-6">
          Cet abonnement est {sub.status === "ENDED" ? "terminé (sa date de fin est passée)" : "résilié"}&nbsp;: il n&apos;est plus facturé
          et ne peut plus être suspendu ni repris. Pour continuer à servir ce client,{" "}
          <Link href={`/billing/subscriptions/new?customerId=${sub.customerId}`} className="font-semibold text-primary">créez un nouvel abonnement</Link>.
        </Alert>
      )}

      <Card className="mb-6">
        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
          {info.map(([label, value]) => (
            <div key={label}>
              <dt className="text-[0.8rem] font-bold text-muted uppercase">{label}</dt>
              <dd className="mt-1 font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card>
        <h2 className="mb-4 text-[1.1rem] font-bold">Factures de l&apos;abonnement ({sub.invoices.length})</h2>
        <Table>
          <THead>
            <tr><Th>Facture</Th><Th>Période</Th><Th>Échéance</Th><Th>Montant TTC</Th><Th>Reste</Th><Th>Statut</Th></tr>
          </THead>
          <TBody>
            {sub.invoices.map(inv => {
              const s = INVOICE_STATUSES[inv.status] || { label: inv.status, tone: "info" as const }
              return (
                <Tr key={inv.id}>
                  <Td className="font-bold whitespace-nowrap">
                    <Link href={`/billing/invoices/${inv.id}`} className="text-primary no-underline hover:text-primary-dark">
                      {inv.status === "DRAFT" ? "Brouillon" : inv.reference}
                    </Link>
                  </Td>
                  <Td className="whitespace-nowrap">{formatDay(inv.periodStart)} → {formatDay(inv.periodEnd)}</Td>
                  <Td className="whitespace-nowrap">{inv.dueDate ? inv.dueDate.toLocaleDateString("fr-FR") : "—"}</Td>
                  <Td className="whitespace-nowrap">{formatMoney(inv.total, inv.currency)}</Td>
                  <Td className="whitespace-nowrap">{inv.status === "DRAFT" || inv.status === "CANCELLED" ? "—" : formatMoney(round2(inv.total - inv.amountPaid), inv.currency)}</Td>
                  <Td><Badge tone={s.tone}>{s.label}</Badge></Td>
                </Tr>
              )
            })}
            {sub.invoices.length === 0 && <EmptyRow colSpan={6}>Aucune facture pour l&apos;instant.</EmptyRow>}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
