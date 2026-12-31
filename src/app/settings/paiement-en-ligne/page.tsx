import Link from "next/link"
import { getGatewaySettings, getOnlinePayments, saveGatewaySettings } from "@/app/online-payment-actions"
import ActionForm from "@/components/billing/ActionForm"
import { CopyField } from "@/components/payments/CopyField"
import { Alert, Badge, Card, Checkbox, Field, FieldGrid, Input, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { formatMoney } from "@/lib/invoicing"
import { PAYMENT_STATES, maskPhone } from "@/lib/payments/online"

export default async function OnlinePaymentSettingsPage() {
  const [settings, payments] = await Promise.all([getGatewaySettings(), getOnlinePayments()])

  if (!settings) {
    return (
      <div>
        <PageHeader title="Paiement en ligne" />
        <Alert tone="warning">Seuls les administrateurs de l&apos;entreprise peuvent régler le paiement en ligne.</Alert>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Paiement en ligne"
        subtitle="Vos clients paient leurs factures et leurs réabonnements par M-Pesa, Orange Money ou Airtel Money, directement sur votre compte FlexPay"
      />

      <div className="flex flex-col gap-8">
        {settings.simulation && (
          <Alert tone="warning">
            <strong>Mode simulation actif sur ce serveur.</strong>{" "}Les paiements sont simulés : aucun argent réel, et les encaissements créés sont fictifs. À n&apos;utiliser que pour les essais.
          </Alert>
        )}

        <Card>
          <h2 className="text-lg font-semibold text-ink">Compte marchand FlexPay</h2>
          <p className="mt-1 mb-6 text-sm text-muted">
            L&apos;argent payé par vos clients arrive sur votre propre compte FlexPay, kassOne ne le touche jamais.
            Le code marchand et le jeton d&apos;API vous sont remis par FlexPay à l&apos;ouverture du compte (RCCM et NIF demandés).
          </p>
          <ActionForm action={saveGatewaySettings} success="Réglages enregistrés" submitLabel="Enregistrer" bare>
            <FieldGrid>
              <Field label="Code marchand *" htmlFor="merchantCode">
                <Input id="merchantCode" name="merchantCode" defaultValue={settings.merchantCode} required autoComplete="off" maxLength={100} />
              </Field>
              <Field label={settings.hasToken ? "Nouveau jeton d'API" : "Jeton d'API *"} htmlFor="token"
                hint={settings.hasToken ? "Un jeton est enregistré (chiffré). Laissez vide pour le garder." : "Il est enregistré chiffré et n'est plus jamais affiché."}>
                <Input id="token" name="token" type="password" autoComplete="new-password" required={!settings.hasToken} />
              </Field>
            </FieldGrid>
            <Checkbox name="enabled" defaultChecked={settings.enabled} label="Activer le paiement en ligne (factures et réabonnements)" />
            <div className="mt-5">
              <Field label="Adresse de rappel (à donner à FlexPay si on vous la demande)" htmlFor="callbackUrl">
                <CopyField id="callbackUrl" value={settings.callbackUrl} />
              </Field>
            </div>
          </ActionForm>
        </Card>

        <Card flush>
          <div className="p-5 md:p-6">
            <h2 className="text-lg font-semibold text-ink">Derniers paiements en ligne</h2>
            <p className="mt-1 text-sm text-muted">
              Un paiement confirmé est enregistré automatiquement (mode Mobile Money) : sur sa facture, ou comme réabonnement avec sa facture payée. « À régulariser » : l&apos;argent est arrivé mais la facture n&apos;a pas pu être mise à jour (déjà réglée entre-temps, par exemple).
            </p>
          </div>
          <Table>
            <THead>
              <tr>
                <Th>Date</Th>
                <Th>Objet</Th>
                <Th>Téléphone</Th>
                <Th className="text-right">Montant</Th>
                <Th>Statut</Th>
                <Th>Détail</Th>
              </tr>
            </THead>
            <TBody>
              {payments.map(p => {
                const state = PAYMENT_STATES[p.status as keyof typeof PAYMENT_STATES] || { label: p.status, tone: "neutral" as const }
                return (
                  <Tr key={p.id}>
                    <Td className="whitespace-nowrap">{p.createdAt.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</Td>
                    <Td>
                      {p.subscriptionId && p.subscriptionReference ? (
                        <Link href={`/billing/subscriptions/${p.subscriptionId}`} className="font-medium text-primary hover:underline">
                          Réabonnement {p.subscriptionReference}{p.periods && p.periods > 1 ? ` (${p.periods} périodes)` : ""}
                        </Link>
                      ) : p.invoiceId && p.invoiceReference ? (
                        <Link href={`/billing/invoices/${p.invoiceId}`} className="font-medium text-primary hover:underline">Facture {p.invoiceReference}</Link>
                      ) : "—"}
                    </Td>
                    <Td className="whitespace-nowrap">{maskPhone(p.phone)}</Td>
                    <Td className="text-right whitespace-nowrap tabular-nums">{formatMoney(p.amount, p.currency)}</Td>
                    <Td><Badge tone={state.tone}>{state.label}</Badge></Td>
                    <Td className="text-sm text-muted">
                      {[p.channel, p.providerReference || p.orderNumber, p.status !== "PENDING" ? p.message : null].filter(Boolean).join(" · ") || "—"}
                    </Td>
                  </Tr>
                )
              })}
              {payments.length === 0 && <EmptyRow colSpan={6}>Aucun paiement en ligne pour le moment.</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </div>
    </div>
  )
}
