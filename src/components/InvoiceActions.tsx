"use client"

import { useState } from 'react'
import { Banknote, Check, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { cancelInvoice, deleteDraftInvoice, issueInvoice, recordPayment } from '@/app/finance-actions'
import { PAYMENT_METHODS, formatMoney, round2 } from '@/lib/invoicing'
import { Alert, Button, ButtonLink, Card, Input, Label, Select } from '@/components/ui'

type Props = {
  invoiceId: string
  status: string
  total: number
  balance: number
  currency: string
  basePath?: string
}

type Result = { ok: true; id?: string } | { ok: false; error: string }

export default function InvoiceActions({ invoiceId, status, total, balance, currency, basePath = '/finance/invoices' }: Props) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [amount, setAmount] = useState(balance)
  const [method, setMethod] = useState('CASH')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [reference, setReference] = useState('')

  const run = async (action: () => Promise<Result>, success: string, after?: () => void) => {
    setBusy(true)
    const result = await action()
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    toast.success(success)
    if (after) after()
    else router.refresh()
  }

  const canPay = status === 'SENT' || status === 'PARTIALLY_PAID'
  const canCancel = status === 'DRAFT' || status === 'SENT'

  return (
    <Card id="encaissement" className="mx-auto mb-6 max-w-[800px] scroll-mt-24 print:hidden">
      {status === 'DRAFT' && (
        <Alert tone="warning" className="mb-4">
          <strong>Brouillon :</strong> validez la facture pour lui donner son numéro définitif. Vous pourrez ensuite encaisser le paiement juste ici, en une ou plusieurs fois.
        </Alert>
      )}
      <div className="flex flex-wrap items-center gap-3">
        {status === 'DRAFT' && (
          <>
            <Button disabled={busy}
              onClick={() => confirm('Valider la facture ? Elle recevra son numéro définitif et ne pourra plus être modifiée.') &&
                run(() => issueInvoice(invoiceId), 'Facture validée : vous pouvez encaisser le paiement')}>
              <Check size={16} /> Valider pour encaisser
            </Button>
            <ButtonLink href={`${basePath}/${invoiceId}/edit`} variant="outline">Modifier</ButtonLink>
            <Button variant="danger-soft" disabled={busy}
              onClick={() => confirm('Supprimer ce brouillon ?') &&
                run(() => deleteDraftInvoice(invoiceId), 'Brouillon supprimé', () => { router.push(basePath); router.refresh() })}>
              Supprimer le brouillon
            </Button>
          </>
        )}
        {canCancel && status !== 'DRAFT' && (
          <Button variant="danger-soft" disabled={busy}
            onClick={() => confirm("Annuler cette facture ? L'écriture de vente sera contre-passée.") &&
              run(() => cancelInvoice(invoiceId), 'Facture annulée')}>
            <X size={16} /> Annuler la facture
          </Button>
        )}
        {status === 'PARTIALLY_PAID' && (
          <span className="text-[0.85rem] text-muted">Une facture qui a reçu un paiement ne peut plus être annulée.</span>
        )}
      </div>

      {canPay && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            run(() => recordPayment(invoiceId, { amount, method, date, reference }),
              amount >= balance ? 'Paiement encaissé : facture soldée' : 'Paiement partiel encaissé')
          }}
          className="mt-5 border-t border-line pt-5"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <Banknote size={20} className="text-primary" /> Encaisser un paiement
            </h3>
            {amount !== balance && (
              <Button size="sm" variant="primary-soft" onClick={() => setAmount(balance)}>Tout le reste</Button>
            )}
          </div>
          <dl className="mb-4 grid grid-cols-3 gap-2 rounded-control bg-slate-50 p-3 text-center text-[0.85rem]">
            <div>
              <dt className="text-muted">Total TTC</dt>
              <dd className="font-semibold">{formatMoney(total, currency)}</dd>
            </div>
            <div>
              <dt className="text-muted">Déjà payé</dt>
              <dd className="font-semibold text-green-700">{formatMoney(round2(total - balance), currency)}</dd>
            </div>
            <div>
              <dt className="text-muted">Reste à payer</dt>
              <dd className="font-bold text-primary-dark">{formatMoney(balance, currency)}</dd>
            </div>
          </dl>
          <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(4,1fr)_auto]">
            <div>
              <Label htmlFor="pay-amount">Montant reçu</Label>
              <Input id="pay-amount" type="number" min="0.01" step="0.01" max={balance} value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)} required />
            </div>
            <div>
              <Label htmlFor="pay-method">Mode</Label>
              <Select id="pay-method" value={method} onChange={(e) => setMethod(e.target.value)}>
                {Object.entries(PAYMENT_METHODS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </Select>
            </div>
            <div>
              <Label htmlFor="pay-date">Date</Label>
              <Input id="pay-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="pay-ref">Référence</Label>
              <Input id="pay-ref" type="text" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="N° transaction, chèque..." />
            </div>
            <Button type="submit" disabled={busy || amount <= 0} className="py-3">
              <Banknote size={16} /> Encaisser
            </Button>
          </div>
          <p className="mt-2 text-[0.8rem] text-muted">
            Un montant inférieur au reste enregistre un paiement partiel ; la facture passe à « Payée » quand tout est réglé.
          </p>
        </form>
      )}
    </Card>
  )
}
