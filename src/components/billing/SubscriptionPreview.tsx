"use client"

import { useEffect, useRef, useState } from "react"
import { Alert } from "@/components/ui"
import { addDays, billingPeriod, formatDay, today } from "@/lib/billing"
import { formatMoney, invoiceTotals } from "@/lib/invoicing"

type Plan = { id: string; price: number; taxRate: number; interval: string }

// Même borne que le rattrapage côté serveur (MAX_CATCH_UP dans lib/billing-run)
const MAX_CATCH_UP = 24

/**
 * Aperçu de ce que la création va facturer, recalculé à chaque saisie dans le formulaire parent :
 * montant de chaque facture, nombre de factures créées tout de suite (rattrapage) et échéance.
 */
export default function SubscriptionPreview({ plans, currency, taxEnabled }: { plans: Plan[]; currency: string; taxEnabled: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    const form = ref.current?.closest("form")
    if (!form) return
    const read = () => setValues(Object.fromEntries([...new FormData(form).entries()].map(([k, v]) => [k, String(v)])))
    read()
    form.addEventListener("input", read)
    form.addEventListener("change", read)
    return () => { form.removeEventListener("input", read); form.removeEventListener("change", read) }
  }, [])

  const plan = plans.find(p => p.id === values.planId)
  const quantity = parseInt(values.quantity || "1", 10)
  const unitPrice = values.unitPrice ? parseFloat(values.unitPrice.replace(",", ".")) : plan?.price
  const start = /^\d{4}-\d{2}-\d{2}$/.test(values.startDate || "") ? new Date(`${values.startDate}T00:00:00Z`) : null
  const end = /^\d{4}-\d{2}-\d{2}$/.test(values.endDate || "") ? new Date(`${values.endDate}T00:00:00Z`) : null
  const term = parseInt(values.paymentTermDays || "15", 10)

  if (!plan || !start || !Number.isInteger(quantity) || quantity <= 0 || unitPrice === undefined || !Number.isFinite(unitPrice) || !Number.isInteger(term)) {
    return <div ref={ref} />
  }

  const totals = invoiceTotals([{ quantity, unitPrice, taxRate: taxEnabled ? plan.taxRate : 0 }])
  const money = (n: number) => formatMoney(n, currency)

  // Payé d'avance : rien n'est facturé sans paiement
  if ((values.billingMode || "PREPAID") === "PREPAID") {
    const paying = values.payNow === "on"
    const periods = parseInt(values.payPeriods || "1", 10)
    const ok = paying && Number.isInteger(periods) && periods >= 1 && periods <= MAX_CATCH_UP
    const nextRenewal = billingPeriod(start, plan.interval, ok ? periods : 0).start
    return (
      <div ref={ref} className="mb-5">
        <Alert tone="info">
          <strong>Chaque période : {money(totals.total)}{totals.taxTotal > 0 && " TTC"}</strong>
          {totals.taxTotal > 0 && <span className="text-muted"> ({money(totals.subtotal)} HT + TVA {money(totals.taxTotal)})</span>}.
          <br />
          {ok
            ? <>Le client paie <strong>{money(totals.total * periods)}</strong> maintenant{periods > 1 && ` (${periods} périodes)`} : {periods > 1 ? "les factures seront créées" : "la facture sera créée"} déjà payée{periods > 1 && "s"}. Prochain réabonnement le <strong>{formatDay(nextRenewal)}</strong>.</>
            : <>Aucune facture tant que le client n&apos;a pas payé. Réabonnement attendu dès le {formatDay(nextRenewal)}.</>}
        </Alert>
      </div>
    )
  }

  const now = today()
  let count = 0
  while (count < MAX_CATCH_UP) {
    const p = billingPeriod(start, plan.interval, count)
    if (p.start > now || (end && p.start >= end)) break
    count++
  }
  const first = billingPeriod(start, plan.interval, 0)
  const due = addDays(first.start > now ? first.start : now, term)

  return (
    <div ref={ref} className="mb-5">
      <Alert tone={count > 1 ? "warning" : "info"}>
        <strong>Chaque facture : {money(totals.total)}{totals.taxTotal > 0 && " TTC"}</strong>
        {totals.taxTotal > 0 && <span className="text-muted"> ({money(totals.subtotal)} HT + TVA {money(totals.taxTotal)})</span>}.
        <br />
        {count === 0 && <>Aucune facture tout de suite : la première partira le {formatDay(first.start)}, à payer avant le {formatDay(due)}.</>}
        {count === 1 && <>La première facture (période du {formatDay(first.start)} au {formatDay(first.end)}) sera créée tout de suite, à payer avant le {formatDay(due)}.</>}
        {count > 1 && <>La date de début est passée : <strong>{count} factures</strong> seront créées tout de suite (une par période depuis le {formatDay(first.start)}), toutes à payer avant le {formatDay(due)}.</>}
      </Alert>
    </div>
  )
}
