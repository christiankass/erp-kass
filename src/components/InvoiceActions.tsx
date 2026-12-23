"use client"

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { cancelInvoice, deleteDraftInvoice, issueInvoice, recordPayment } from '@/app/finance-actions'
import { PAYMENT_METHODS, formatMoney } from '@/lib/invoicing'

type Props = {
  invoiceId: string
  status: string
  balance: number
  currency: string
  basePath?: string
}

type Result = { ok: true; id?: string } | { ok: false; error: string }

export default function InvoiceActions({ invoiceId, status, balance, currency, basePath = '/finance/invoices' }: Props) {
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
    <div className="card no-print" style={{ maxWidth: '800px', margin: '0 auto 1.5rem auto' }}>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {status === 'DRAFT' && (
          <>
            <button className="btn btn-primary" disabled={busy}
              onClick={() => confirm('Valider la facture ? Elle recevra son numéro définitif et ne pourra plus être modifiée.') &&
                run(() => issueInvoice(invoiceId), 'Facture validée')}>
              ✓ Valider la facture
            </button>
            <Link href={`${basePath}/${invoiceId}/edit`} className="btn">Modifier</Link>
            <button className="btn" disabled={busy} style={{ background: '#fee2e2', color: '#991b1b' }}
              onClick={() => confirm('Supprimer ce brouillon ?') &&
                run(() => deleteDraftInvoice(invoiceId), 'Brouillon supprimé', () => { router.push(basePath); router.refresh() })}>
              Supprimer le brouillon
            </button>
          </>
        )}
        {canCancel && status !== 'DRAFT' && (
          <button className="btn" disabled={busy} style={{ background: '#fee2e2', color: '#991b1b' }}
            onClick={() => confirm("Annuler cette facture ? L'écriture de vente sera contre-passée.") &&
              run(() => cancelInvoice(invoiceId), 'Facture annulée')}>
            ✗ Annuler la facture
          </button>
        )}
        {status === 'PARTIALLY_PAID' && (
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Une facture qui a reçu un paiement ne peut plus être annulée.
          </span>
        )}
      </div>

      {canPay && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            run(() => recordPayment(invoiceId, { amount, method, date, reference }), 'Paiement enregistré')
          }}
          style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)' }}
        >
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem' }}>
            Enregistrer un paiement <span style={{ fontWeight: 400, color: 'var(--text-secondary)' }}>(reste : {formatMoney(balance, currency)})</span>
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem', alignItems: 'end' }}>
            <div>
              <label className="form-label">Montant</label>
              <input type="number" className="form-input" min="0.01" step="0.01" max={balance} value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)} required />
            </div>
            <div>
              <label className="form-label">Mode</label>
              <select className="form-select" value={method} onChange={(e) => setMethod(e.target.value)}>
                {Object.entries(PAYMENT_METHODS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Date</label>
              <input type="date" className="form-input" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div>
              <label className="form-label">Référence</label>
              <input type="text" className="form-input" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="N° transaction, chèque..." />
            </div>
            <button type="submit" className="btn btn-primary" disabled={busy}>Enregistrer</button>
          </div>
        </form>
      )}
    </div>
  )
}
