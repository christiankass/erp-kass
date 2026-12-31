"use client"

import { useState } from "react"
import { Checkbox, Field, FieldGrid, Input, Select } from "@/components/ui"
import { BILLING_MODES, type BillingMode } from "@/lib/billing"
import { PAYMENT_METHODS } from "@/lib/invoicing"

/**
 * Choix du mode de facturation d'un nouvel abonnement et champs qui en dépendent :
 * payé d'avance → paiement reçu à la création ; facture d'abord → délai de paiement et validation des factures.
 */
export default function SubscriptionModeFields() {
  const [mode, setMode] = useState<BillingMode>("PREPAID")
  const [payNow, setPayNow] = useState(true)
  const today = new Date().toISOString().slice(0, 10)

  return (
    <>
      <Field label="Mode de facturation *" htmlFor="sub-mode" hint={BILLING_MODES[mode].description}>
        <Select id="sub-mode" name="billingMode" value={mode} onChange={(e) => setMode(e.target.value as BillingMode)}>
          {(Object.keys(BILLING_MODES) as BillingMode[]).map(key => <option key={key} value={key}>{BILLING_MODES[key].label}</option>)}
        </Select>
      </Field>

      {mode === "PREPAID" ? (
        <div className="mb-5 rounded-control border border-line p-4">
          <Checkbox
            name="payNow"
            checked={payNow}
            onChange={(e) => setPayNow(e.target.checked)}
            className="mb-3 items-start"
            label="Le client paie maintenant : enregistrer son paiement et créer la facture déjà payée."
          />
          {payNow && (
            <FieldGrid from="sm">
              <Field label="Périodes payées *" htmlFor="sub-pay-periods">
                <Input id="sub-pay-periods" name="payPeriods" type="number" min="1" max="24" step="1" defaultValue={1} required />
              </Field>
              <Field label="Mode de paiement *" htmlFor="sub-pay-method">
                <Select id="sub-pay-method" name="payMethod" defaultValue="CASH">
                  {Object.entries(PAYMENT_METHODS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </Select>
              </Field>
              <Field label="Date du paiement *" htmlFor="sub-pay-date">
                <Input id="sub-pay-date" name="payDate" type="date" max={today} defaultValue={today} required />
              </Field>
              <Field label="Référence" htmlFor="sub-pay-ref">
                <Input id="sub-pay-ref" name="payReference" type="text" placeholder="N° transaction, reçu…" />
              </Field>
            </FieldGrid>
          )}
        </div>
      ) : (
        <>
          <FieldGrid from="sm">
            <Field label="Délai de paiement (jours)" htmlFor="sub-term"
              hint="Échéance de chaque facture = date de facturation + ce délai. Mettez 0 pour un paiement le jour même.">
              <Input id="sub-term" name="paymentTermDays" type="number" min="0" max="365" defaultValue={15} />
            </Field>
          </FieldGrid>
          <Checkbox
            name="autoIssue"
            defaultChecked
            className="mb-5 items-start"
            label="Valider automatiquement les factures (numéro définitif et écriture comptable). Décochez pour les relire en brouillon."
          />
        </>
      )}
    </>
  )
}
