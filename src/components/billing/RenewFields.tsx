"use client"

import { useState } from "react"
import { Alert, Field, FieldGrid, Input, Select } from "@/components/ui"
import { billingPeriod, formatDay } from "@/lib/billing"
import { PAYMENT_METHODS, formatMoney, round2 } from "@/lib/invoicing"

export type RenewableSubscription = {
  id: string
  label: string
  /** Montant TTC d'une période */
  periodTotal: number
  interval: string
  /** Début de l'abonnement (AAAA-MM-JJ) et périodes déjà écoulées : mêmes calculs que le serveur */
  startDate: string
  cyclesDone: number
  /** Prochain réabonnement (début de la prochaine période non payée), AAAA-MM-JJ */
  nextBillingDate: string
  /** Périodes encore possibles avant la date de fin (null = sans limite, 24 au plus) */
  maxPeriods: number | null
}

/**
 * Champs du formulaire « Enregistrer un réabonnement » : abonnement (si plusieurs), nombre de périodes payées,
 * mode, date et référence du paiement, avec le montant à encaisser et la nouvelle date de réabonnement.
 */
export default function RenewFields({ subscriptions, currency }: { subscriptions: RenewableSubscription[]; currency: string }) {
  const [subId, setSubId] = useState(subscriptions.length === 1 ? subscriptions[0].id : "")
  const [periods, setPeriods] = useState(1)
  const today = new Date().toISOString().slice(0, 10)
  const sub = subscriptions.find(s => s.id === subId)
  const max = Math.min(24, sub?.maxPeriods ?? 24)
  const valid = sub && Number.isInteger(periods) && periods >= 1 && periods <= max
  const next = sub && valid
    ? billingPeriod(new Date(`${sub.startDate}T00:00:00Z`), sub.interval, sub.cyclesDone + periods).start
    : null

  return (
    <>
      {sub && <input type="hidden" name="expectedCyclesDone" value={sub.cyclesDone} />}
      {subscriptions.length === 1 ? (
        <input type="hidden" name="subscriptionId" value={subId} />
      ) : (
        <Field label="Abonnement *" htmlFor="renew-sub">
          <Select id="renew-sub" name="subscriptionId" required value={subId} onChange={(e) => setSubId(e.target.value)}>
            <option value="" disabled>-- Sélectionner un abonnement --</option>
            {subscriptions.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
          </Select>
        </Field>
      )}
      <FieldGrid from="sm">
        <Field label="Périodes payées *" htmlFor="renew-periods" hint={sub ? `${max} au plus` : undefined}>
          <Input id="renew-periods" name="periods" type="number" min="1" max={max} step="1" required value={periods}
            onChange={(e) => setPeriods(parseInt(e.target.value, 10) || 0)} />
        </Field>
        <Field label="Mode de paiement *" htmlFor="renew-method">
          <Select id="renew-method" name="method" defaultValue="CASH">
            {Object.entries(PAYMENT_METHODS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </Select>
        </Field>
        <Field label="Date du paiement *" htmlFor="renew-date">
          <Input id="renew-date" name="date" type="date" required max={today} defaultValue={today} />
        </Field>
        <Field label="Référence" htmlFor="renew-ref">
          <Input id="renew-ref" name="reference" type="text" placeholder="N° transaction, reçu…" />
        </Field>
      </FieldGrid>
      {sub && valid && next && (
        <Alert tone="info" className="mb-2">
          <strong>À encaisser : {formatMoney(round2(sub.periodTotal * periods), currency)}</strong>
          {periods > 1 && <> ({periods} × {formatMoney(sub.periodTotal, currency)})</>}.
          <br />
          Couvre du {formatDay(new Date(`${sub.nextBillingDate}T00:00:00Z`))} au {formatDay(new Date(next.getTime() - 86_400_000))}.
          Prochain réabonnement le <strong>{formatDay(next)}</strong>. La facture sera créée déjà payée.
        </Alert>
      )}
    </>
  )
}
