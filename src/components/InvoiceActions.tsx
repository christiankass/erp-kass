"use client"

import { useState } from 'react'
import { Banknote, Check, Trash2, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { cancelInvoice, deleteDraftInvoice, issueInvoice, recordPayment } from '@/app/finance-actions'
import { PAYMENT_METHODS, formatMoney, round2 } from '@/lib/invoicing'
import { Alert, Button, ButtonLink, Card, ConfirmDialog, Input, Label, Select } from '@/components/ui'

type Props = {
  invoiceId: string
  status: string
  total: number
  balance: number
  currency: string
  basePath?: string
  invoiceReference?: string
  noTax?: boolean
  /** Période facturée (factures d'abonnement), pour prévenir avant une annulation */
  period?: string | null
  /** Facture d'un abonnement payé d'avance */
  prepaid?: boolean
}

type Result = { ok: true; id?: string } | { ok: false; error: string }

export default function InvoiceActions({ invoiceId, status, total, balance, currency, basePath = '/finance/invoices', invoiceReference, noTax, period, prepaid }: Props) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [dialog, setDialog] = useState<null | 'issue' | 'delete' | 'cancel'>(null)
  const [amount, setAmount] = useState(balance)
  const [method, setMethod] = useState('CASH')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [reference, setReference] = useState('')

  const run = async (action: () => Promise<Result>, success: string, after?: () => void) => {
    setBusy(true)
    const result = await action()
    setBusy(false)
    if (!result.ok) return toast.error(result.error)
    setDialog(null)
    toast.success(success)
    if (after) after()
    else router.refresh()
  }

  const canPay = status === 'SENT' || status === 'PARTIALLY_PAID'
  const canCancel = status === 'SENT' || status === 'PARTIALLY_PAID' || status === 'PAID'
  const paid = round2(total - balance)
  const money = (n: number) => formatMoney(n, currency)

  return (
    <Card id="encaissement" className="mx-auto mb-6 max-w-[800px] scroll-mt-24 print:hidden">
      {status === 'DRAFT' && (
        <Alert tone="warning" className="mb-4">
          <strong>Brouillon :</strong> validez la facture pour lui donner son numéro définitif. Vous pourrez ensuite encaisser le paiement juste ici, en une ou plusieurs fois.
        </Alert>
      )}
      {status === 'PAID' && (
        <Alert tone="success" className="mb-4">
          Facture soldée. En cas d&apos;erreur, vous pouvez annuler un encaissement (dans « Paiements reçus ») ou annuler toute la facture, puis la supprimer.
        </Alert>
      )}
      {status === 'DRAFT' && (
      <div className="flex flex-wrap items-center gap-3">
          <>
            <Button disabled={busy} onClick={() => setDialog('issue')}>
              <Check size={16} /> Valider pour encaisser
            </Button>
            <ButtonLink href={`${basePath}/${invoiceId}/edit`} variant="outline">Modifier</ButtonLink>
            <Button variant="danger-soft" disabled={busy} onClick={() => setDialog('delete')}>
              <Trash2 size={16} /> Supprimer le brouillon
            </Button>
          </>
      </div>
      )}

      <ConfirmDialog
        open={dialog === 'issue'}
        onClose={() => setDialog(null)}
        busy={busy}
        variant="primary"
        title="Valider la facture ?"
        confirmLabel={<><Check size={16} /> Valider</>}
        onConfirm={() => run(() => issueInvoice(invoiceId), 'Facture validée : vous pouvez encaisser le paiement')}
      >
        <p>Elle recevra son numéro définitif et l&apos;écriture de vente sera passée en comptabilité. Elle ne pourra plus être modifiée ni supprimée, seulement annulée.</p>
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === 'delete'}
        onClose={() => setDialog(null)}
        busy={busy}
        title="Supprimer ce brouillon ?"
        confirmLabel={<><Trash2 size={16} /> Supprimer définitivement</>}
        onConfirm={() => run(() => deleteDraftInvoice(invoiceId), 'Brouillon supprimé', () => { router.push(basePath); router.refresh() })}
      >
        <p>Le brouillon n&apos;a pas encore de numéro ni d&apos;écriture comptable : il sera effacé définitivement.</p>
        <p className="text-muted">S&apos;il vient d&apos;un devis, le devis redevient facturable.</p>
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === 'cancel'}
        onClose={() => setDialog(null)}
        busy={busy}
        title={`Annuler la facture${invoiceReference ? ` ${invoiceReference}` : ''} ?`}
        confirmLabel={<><X size={16} /> Annuler la facture</>}
        cancelLabel="Ne pas annuler"
        reasonLabel="Motif de l'annulation"
        reasonPlaceholder="Erreur de client, commande annulée…"
        onConfirm={(motif) => run(() => cancelInvoice(invoiceId, motif), 'Facture annulée')}
      >
        <p>La facture garde son numéro, passe au statut « Annulée » et son écriture de vente est contre-passée dans le journal. Une fois annulée, vous pourrez la supprimer si besoin.</p>
        {period && (
          <Alert tone="info">
            {prepaid
              ? <>Cette facture couvre la période {period} d&apos;un abonnement payé d&apos;avance. Après l&apos;annulation, la période reste comptée comme réglée : la date du prochain réabonnement ne change pas.</>
              : <>Cette facture couvre la période {period} de l&apos;abonnement. Après l&apos;annulation, vous pourrez la refacturer depuis la facture annulée (bouton « Refacturer la période »).</>}
          </Alert>
        )}
        {paid > 0 && (
          <Alert tone="warning">
            <strong>{money(paid)} déjà encaissés</strong> seront annulés en même temps (écritures de règlement contre-passées). Pensez à rembourser le client.
          </Alert>
        )}
      </ConfirmDialog>

      {canPay && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            run(() => recordPayment(invoiceId, { amount, method, date, reference }),
              amount >= balance ? 'Paiement encaissé : facture soldée' : 'Paiement partiel encaissé')
          }}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <Banknote size={20} className="text-primary" /> Encaisser un paiement
            </h3>
            {amount !== balance && (
              <Button size="sm" variant="primary-soft" onClick={() => setAmount(balance)}>Tout le reste</Button>
            )}
          </div>
          <dl className="mb-4 grid grid-cols-1 gap-2 rounded-control bg-slate-50 p-3 text-[0.85rem] sm:grid-cols-3 sm:text-center">
            <div className="flex items-baseline justify-between gap-3 sm:block">
              <dt className="text-muted">{noTax ? 'Total' : 'Total TTC'}</dt>
              <dd className="font-semibold">{formatMoney(total, currency)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 sm:block">
              <dt className="text-muted">Déjà payé</dt>
              <dd className="font-semibold text-green-700">{money(paid)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 sm:block">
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

      {canCancel && (
        <div className={status === 'PAID' ? '' : 'mt-5 border-t border-line pt-4'}>
          <Button variant="danger-link" disabled={busy} onClick={() => setDialog('cancel')}>
            <X size={16} /> Annuler la facture…
          </Button>
        </div>
      )}
    </Card>
  )
}
