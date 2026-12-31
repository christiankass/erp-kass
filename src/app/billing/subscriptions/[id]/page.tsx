import Link from "next/link"
import { notFound } from "next/navigation"
import { billSubscriptionNow, getBillingSettings, getSubscriptionById, renewSubscriptionForm, setSubscriptionBillingMode } from "@/app/billing-actions"
import ActionForm from "@/components/billing/ActionForm"
import { PayLinkButton } from "@/components/payments/PayLinkButton"
import { isOnlinePaymentEnabled } from "@/app/online-payment-actions"
import { getCompanyInfo } from "@/app/settings-actions"
import { MOBILE_MONEY_CURRENCIES } from "@/lib/payments/pawapay"
import RenewFields from "@/components/billing/RenewFields"
import ActionButton from "@/components/billing/ActionButton"
import DeleteSubscriptionButton from "@/components/billing/DeleteSubscriptionButton"
import SubscriptionStatusActions from "@/components/billing/SubscriptionStatusActions"
import { BILLING_INTERVALS, BILLING_MODES, SUBSCRIPTION_STATUSES, addDays, billingPeriod, formatDay, paidThrough, toRenewable, today } from "@/lib/billing"
import { INVOICE_STATUSES, formatMoney, invoiceTotals, round2 } from "@/lib/invoicing"
import { Alert, Badge, Card, CreateDialog, Metric, MetricGrid, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"

export default async function SubscriptionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [sub, settings] = await Promise.all([getSubscriptionById(id), getBillingSettings()])
  if (!sub) notFound()

  const status = SUBSCRIPTION_STATUSES[sub.status] || { label: sub.status, tone: "info" as const }
  // TVA désactivée : les factures sont émises sans TVA (même règle que billNextPeriod)
  const taxRate = settings?.taxEnabled === false ? 0 : sub.taxRate
  const totals = invoiceTotals([{ quantity: sub.quantity, unitPrice: sub.unitPrice, taxRate }])
  const currency = sub.invoices[0]?.currency || settings?.currency || "CDF"
  const money = (n: number) => formatMoney(n, currency)
  const next = sub.status === "ACTIVE" && sub.nextBillingDate ? billingPeriod(sub.startDate, sub.interval, sub.cyclesDone) : null
  // Même calcul que billNextPeriod : facturée au début de la période (ou aujourd'hui si elle a commencé), plus le délai
  const nextDue = next ? addDays(next.start > today() ? next.start : today(), sub.paymentTermDays) : null
  const open = sub.invoices.filter(i => i.status === "SENT" || i.status === "PARTIALLY_PAID")
  const due = round2(open.reduce((s, i) => s + i.total - i.amountPaid, 0))
  const ahead = next ? next.start > today() : false
  // Rattrapage : plusieurs factures impayées avec la même échéance (abonnement créé avec une date de début passée…)
  const sameDue = Object.values(open.reduce<Record<string, number>>((acc, i) => {
    if (i.dueDate) acc[i.dueDate.toISOString().slice(0, 10)] = (acc[i.dueDate.toISOString().slice(0, 10)] || 0) + 1
    return acc
  }, {})).some(n => n > 1)

  // Payé d'avance : le client règle, puis la facture (déjà payée) sert de justificatif
  const prepaid = sub.billingMode === "PREPAID"
  const covered = paidThrough(sub)
  const renewDate = sub.status === "ACTIVE" ? sub.nextBillingDate : null
  const expired = Boolean(prepaid && renewDate && renewDate <= today())
  const canRenew = prepaid && sub.status === "ACTIVE" && sub.nextBillingDate !== null
  // Réabonnement payé en ligne par le client (mobile money), si l'entreprise l'a activé
  const renewOnline = canRenew && MOBILE_MONEY_CURRENCIES.includes(currency) && totals.total > 0 && await isOnlinePaymentEnabled()
  const companyName = renewOnline ? (await getCompanyInfo())?.name || "" : ""
  const mode = BILLING_MODES[prepaid ? "PREPAID" : "POSTPAID"]
  const otherMode = prepaid ? "POSTPAID" : "PREPAID"
  const canSwitch = sub.status === "ACTIVE" || sub.status === "PAUSED"

  const info: [string, React.ReactNode][] = [
    ["Mode de facturation", <span key="mode" className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      {mode.label}
      {canSwitch && (
        <ActionButton action={setSubscriptionBillingMode.bind(null, sub.id, otherMode)} variant="link" size="sm"
          success="Mode changé" confirmTitle={`Passer en « ${BILLING_MODES[otherMode].label} » ?`} confirmLabel="Changer de mode"
          confirmText={prepaid
            ? "Les prochaines périodes seront facturées automatiquement au début de chaque période, avec un délai de paiement. Les périodes déjà terminées et jamais payées ne seront pas facturées ; la période en cours le sera à la prochaine facturation des échéances."
            : "Plus aucune facture automatique : vous enregistrerez chaque réabonnement au moment où le client paie, et sa facture sera créée déjà payée. Les factures déjà émises ne changent pas."}>
          Passer en « {BILLING_MODES[otherMode].label} »
        </ActionButton>
      )}
    </span>],
    ["Client", sub.customer.name],
    ["Formule", `${sub.planName} · ${BILLING_INTERVALS[sub.interval]?.label}`],
    ["Détail du montant", `${sub.quantity} × ${money(sub.unitPrice)} HT${taxRate > 0 ? `, TVA ${taxRate} %` : ""}`],
    ["Début", formatDay(sub.startDate)],
    ["Date de fin", sub.endDate ? formatDay(sub.endDate) : "Sans date de fin"],
    ...(prepaid ? [] : [
      ["Délai de paiement", sub.paymentTermDays === 0
        ? "À payer le jour de la facturation"
        : `${sub.paymentTermDays} jours après la date de facturation`],
      ["Validation des factures", sub.autoIssue ? "Automatique" : "Manuelle (brouillons)"],
    ] as [string, React.ReactNode][]),
  ]

  return (
    <div>
      <PageHeader
        back={{ href: "/billing/subscriptions", label: "Retour aux abonnements" }}
        title={<span className="inline-flex flex-wrap items-center gap-3">Abonnement {sub.reference} <Badge tone={status.tone} className="text-[0.8rem]">{status.label}</Badge></span>}
        subtitle={sub.notes ? <span className="whitespace-pre-line">{sub.notes}</span> : undefined}
        className="md:mb-6"
        actions={<>
          <SubscriptionStatusActions id={sub.id} status={sub.status} />
          <DeleteSubscriptionButton
            subscriptionId={sub.id}
            reference={sub.reference}
            customerName={sub.customer.name}
            invoiceCount={sub.invoices.length}
            ongoing={sub.status === "ACTIVE" || sub.status === "PAUSED"}
            redirectTo="/billing/subscriptions"
          />
          {renewOnline && (
            <PayLinkButton kind="subscription" targetId={sub.id} reference={sub.reference} companyName={companyName}
              customerPhone={sub.customer.phone} amountLabel={money(totals.total)} />
          )}
          {canRenew && (
            <CreateDialog label="Enregistrer un réabonnement" title={`Réabonnement — ${sub.customer.name}`}>
              <ActionForm action={renewSubscriptionForm} success="Réabonnement enregistré" bare submitLabel="Encaisser et créer la facture" redirectBase="/billing/invoices">
                <RenewFields subscriptions={[toRenewable(sub, settings?.taxEnabled !== false)]} currency={currency} />
              </ActionForm>
            </CreateDialog>
          )}
          {next && !prepaid && (
            <ActionButton action={billSubscriptionNow.bind(null, sub.id)} success="Facture générée" variant={ahead ? "outline" : "primary"}
              confirmTitle={ahead ? "Facturer d'avance ?" : "Facturer cette période ?"} confirmLabel={ahead ? "Facturer d'avance" : "Facturer maintenant"}
              confirmText={ahead
                ? `La période du ${formatDay(next.start)} au ${formatDay(next.end)} n'a pas encore commencé. Sa facture sera créée dès maintenant, alors qu'elle partirait seule le ${formatDay(next.start)}.`
                : `La facture de la période du ${formatDay(next.start)} au ${formatDay(next.end)} va être générée maintenant.`}>
              {ahead ? `Facturer d'avance (${formatDay(next.start)})` : `Facturer la période du ${formatDay(next.start)}`}
            </ActionButton>
          )}
        </>}
      />

      {(sub.status === "ENDED" || sub.status === "CANCELLED") && (
        <Alert className="mb-6">
          Cet abonnement est {sub.status === "ENDED" ? "terminé (sa date de fin est passée)" : "résilié"}&nbsp;: il n&apos;est plus facturé
          et ne peut plus être suspendu ni repris. Pour continuer à servir ce client,{" "}
          <Link href={`/billing/subscriptions/new?customerId=${sub.customerId}`} className="font-semibold text-primary">créez un nouvel abonnement</Link>.
        </Alert>
      )}

      {prepaid ? (
        <>
          <MetricGrid>
            <Metric
              label="Prochain réabonnement"
              value={renewDate ? formatDay(renewDate) : "—"}
              valueClassName={expired ? "text-red-700" : undefined}
            />
            <Metric label="Couvert jusqu'au" value={covered ? formatDay(covered) : "Rien de payé"} valueClassName={covered ? undefined : "text-muted"} />
            <Metric label="Montant par période" value={<>{money(totals.total)} <span className="text-sm font-normal text-muted">{totals.taxTotal > 0 ? "TTC" : ""}</span></>} />
            {due > 0 && <Metric label={`Reste à payer (${open.length} facture${open.length > 1 ? "s" : ""})`} value={money(due)} valueClassName="text-amber-700" />}
          </MetricGrid>
          {expired ? (
            <Alert tone="warning" className="mb-6">
              <strong>Réabonnement attendu depuis le {formatDay(renewDate)}.</strong> Quand le client paie, cliquez sur « Enregistrer un réabonnement » : la facture sera créée déjà payée.
            </Alert>
          ) : (
            <p className="-mt-3 mb-6 text-sm text-muted">
              {renewDate
                ? <>Payé d&apos;avance : le client doit renouveler avant le {formatDay(renewDate)}. Aucune facture n&apos;est créée tant qu&apos;il n&apos;a pas payé.</>
                : sub.status === "ACTIVE" && sub.endDate
                  ? <>Toutes les périodes sont réglées ; l&apos;abonnement se termine le {formatDay(sub.endDate)}.</>
                  : sub.status === "PAUSED" ? <>Abonnement suspendu : pas de réabonnement tant qu&apos;il n&apos;est pas repris.</> : null}
            </p>
          )}
        </>
      ) : (
        <>
          <MetricGrid>
            <Metric label="Montant par période" value={<>{money(totals.total)} <span className="text-sm font-normal text-muted">{totals.taxTotal > 0 ? "TTC" : ""}</span></>} />
            <Metric label={`Reste à payer (${open.length} facture${open.length > 1 ? "s" : ""})`} value={money(due)} valueClassName={due > 0 ? "text-amber-700" : undefined} />
            <Metric
              label="Prochaine facture"
              value={next ? formatDay(next.start) : "Aucune"}
              valueClassName={next ? undefined : "text-muted"}
            />
          </MetricGrid>
          <p className="-mt-3 mb-6 text-sm text-muted">
            {next
              ? <>Prochaine période du {formatDay(next.start)} au {formatDay(next.end)}, à payer avant le {formatDay(nextDue)}.</>
              : sub.status === "ACTIVE" && sub.endDate
                ? <>Dernière période déjà facturée ; l&apos;abonnement se termine le {formatDay(sub.endDate)}.</>
                : sub.status === "PAUSED" ? <>Abonnement suspendu : aucune facture tant qu&apos;il n&apos;est pas repris.</> : null}
          </p>

        </>
      )}

      {sameDue && (
        <Alert tone="warning" className="mb-6">
          Plusieurs factures impayées de cet abonnement arrivent à échéance le même jour : ce sont des périodes passées, facturées en rattrapage. Vérifiez avec le client avant de relancer.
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
                  <Td className="whitespace-nowrap">{inv.periodStart ? <>{formatDay(inv.periodStart)} → {formatDay(inv.periodEnd)}</> : <span className="text-muted">Refacturée (fin {formatDay(inv.periodEnd)})</span>}</Td>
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
