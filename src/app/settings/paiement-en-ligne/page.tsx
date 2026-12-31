import Link from "next/link"
import { getGatewaySettings, getOnlinePayments, saveGatewaySettings } from "@/app/online-payment-actions"
import ActionForm from "@/components/billing/ActionForm"
import { CopyField } from "@/components/payments/CopyField"
import { Alert, Badge, Card, Checkbox, Field, FieldGrid, Input, PageHeader, Select, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { formatMoney } from "@/lib/invoicing"
import { PAYMENT_STATES, maskPhone } from "@/lib/payments/online"
import { providerLabel } from "@/lib/payments/pawapay"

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
        subtitle="Vos clients paient leurs factures et leurs réabonnements par M-Pesa, Orange Money ou Airtel Money, directement sur votre compte pawaPay"
      />

      <div className="flex flex-col gap-8">
        {settings.enabled && settings.environment === "SANDBOX" && !settings.simulation && (
          <Alert tone="info">
            <strong>Mode test pawaPay.</strong>{" "}Les clients voient un bandeau « Mode test », aucun argent réel n&apos;est débité et rien n&apos;est encaissé : les paiements de test apparaissent ci-dessous comme « Test réussi ». Passez en production quand vos essais sont concluants.
          </Alert>
        )}
        {settings.simulation && (
          <Alert tone="warning">
            <strong>Mode simulation actif sur ce serveur.</strong>{" "}Les paiements sont simulés : aucun argent réel, et les encaissements créés sont fictifs. À n&apos;utiliser que pour les essais.
          </Alert>
        )}

        <Card>
          <h2 className="text-lg font-semibold text-ink">Compte pawaPay</h2>
          <p className="mt-1 mb-4 text-sm text-muted">
            L&apos;argent payé par vos clients arrive sur votre propre compte pawaPay, kassOne ne le touche jamais.
            Frais pawaPay en RDC : 2,5 % (M-Pesa), 3 % (Orange), 3,2 % (Airtel), sans abonnement.
          </p>
          <ol className="mb-6 list-decimal space-y-1 pl-5 text-sm text-muted">
            <li>Ouvrez un compte sur pawapay.io et remplissez le questionnaire d&apos;identification de l&apos;entreprise.</li>
            <li>Dans le tableau de bord pawaPay, créez une clé d&apos;API et collez-la ci-dessous.</li>
            <li>Toujours dans pawaPay, déclarez l&apos;adresse de rappel ci-dessous pour les dépôts (deposits).</li>
            <li>Commencez en mode test (clé du tableau de bord sandbox) : aucun argent réel. Passez en production avec la clé de production.</li>
          </ol>
          <ActionForm action={saveGatewaySettings} success="Réglages enregistrés" submitLabel="Enregistrer" bare>
            <FieldGrid>
              <Field label="Environnement" htmlFor="environment" hint="La clé doit venir du même environnement pawaPay.">
                <Select id="environment" name="environment" defaultValue={settings.environment}>
                  <option value="SANDBOX">Test (sandbox) : aucun argent réel</option>
                  <option value="PRODUCTION">Production : vrais paiements</option>
                </Select>
              </Field>
              <Field label={settings.hasToken ? "Nouvelle clé d'API" : "Clé d'API *"} htmlFor="token"
                hint={settings.hasToken ? "Une clé est enregistrée (chiffrée). Laissez vide pour la garder." : "Elle est enregistrée chiffrée et n'est plus jamais affichée."}>
                <Input id="token" name="token" type="password" autoComplete="new-password" required={!settings.hasToken} />
              </Field>
            </FieldGrid>
            <Checkbox name="enabled" defaultChecked={settings.enabled} label="Activer le paiement en ligne (factures et réabonnements)" />
            <div className="mt-5">
              <Field label="Adresse de rappel à déclarer dans pawaPay (dépôts)" htmlFor="callbackUrl">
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
                      {[p.provider === "SIMULATION" ? "Simulation" : p.environment === "SANDBOX" ? "Test" : null, providerLabel(p.operator), p.providerReference, p.status !== "PENDING" ? p.message : null].filter(Boolean).join(" · ") || "—"}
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
