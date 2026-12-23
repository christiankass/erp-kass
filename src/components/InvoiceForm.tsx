"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveInvoiceDraft } from '@/app/finance-actions'
import { formatMoney, invoiceTotals, lineAmounts, taxBreakdown } from '@/lib/invoicing'
import { Plus, Trash2, Save } from 'lucide-react'
import toast from 'react-hot-toast'

type Customer = { id: string, name: string }
type Product = { id: string, name: string, price: number }
type Line = { key: number, productId: string, quantity: number, unitPrice: number, taxRate: number }

type InvoiceFormProps = {
  customers: Customer[]
  products: Product[]
  currency: string
  defaultTaxRate: number
  basePath?: string
  invoiceId?: string
  initial?: {
    customerId: string
    dueDate: string
    notes: string
    lines: { productId: string, quantity: number, unitPrice: number, taxRate: number }[]
  }
}

// Échéance par défaut : 30 jours
const defaultDueDate = () => {
  const d = new Date()
  d.setDate(d.getDate() + 30)
  return d.toISOString().slice(0, 10)
}

export default function InvoiceForm({ customers, products, currency, defaultTaxRate, basePath = '/finance/invoices', invoiceId, initial }: InvoiceFormProps) {
  const router = useRouter()
  const [customerId, setCustomerId] = useState(initial?.customerId || "")
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? defaultDueDate())
  const [notes, setNotes] = useState(initial?.notes || "")
  const [lines, setLines] = useState<Line[]>(() =>
    initial?.lines.length
      ? initial.lines.map((l, i) => ({ key: i, ...l }))
      : [{ key: 0, productId: "", quantity: 1, unitPrice: 0, taxRate: defaultTaxRate }]
  )
  const [loading, setLoading] = useState(false)

  const updateLine = (index: number, patch: Partial<Line>) => {
    setLines(lines.map((l, i) => i === index ? { ...l, ...patch } : l))
  }

  const handleProductChange = (index: number, productId: string) => {
    const product = products.find(p => p.id === productId)
    updateLine(index, product ? { productId, unitPrice: product.price } : { productId })
  }

  const addLine = () => {
    setLines([...lines, { key: Math.max(...lines.map(l => l.key)) + 1, productId: "", quantity: 1, unitPrice: 0, taxRate: defaultTaxRate }])
  }

  const removeLine = (index: number) => {
    if (lines.length > 1) setLines(lines.filter((_, i) => i !== index))
  }

  const totals = invoiceTotals(lines)
  const breakdown = taxBreakdown(lines).filter(b => b.rate > 0)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!customerId) return toast.error('Veuillez sélectionner un client')
    if (lines.some(l => !l.productId)) return toast.error('Veuillez sélectionner un produit pour toutes les lignes')

    setLoading(true)
    const result = await saveInvoiceDraft({
      customerId,
      dueDate: dueDate || null,
      notes: notes || null,
      lines: lines.map(({ productId, quantity, unitPrice, taxRate }) => ({ productId, quantity, unitPrice, taxRate }))
    }, invoiceId)

    if (!result.ok) {
      toast.error(result.error)
      setLoading(false)
      return
    }
    toast.success('Brouillon enregistré')
    router.push(`${basePath}/${result.id}`)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div>
          <label className="form-label">Client *</label>
          <select className="form-select" value={customerId} onChange={(e) => setCustomerId(e.target.value)} required>
            <option value="" disabled>-- Sélectionner un client --</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label">Date d&apos;échéance</label>
          <input type="date" className="form-input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Lignes de la facture</h3>

        <div className="erp-table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Produit / Service</th>
                <th style={{ width: '100px' }}>Quantité</th>
                <th style={{ width: '150px' }}>Prix unitaire HT</th>
                <th style={{ width: '100px' }}>TVA %</th>
                <th style={{ width: '160px' }}>Total HT</th>
                <th style={{ width: '50px' }}></th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => (
                <tr key={line.key}>
                  <td>
                    <select className="form-select" value={line.productId} onChange={(e) => handleProductChange(index, e.target.value)} required>
                      <option value="" disabled>Choisir un produit...</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input type="number" min="1" step="1" className="form-input" value={line.quantity}
                      onChange={(e) => updateLine(index, { quantity: parseInt(e.target.value) || 0 })} required />
                  </td>
                  <td>
                    <input type="number" min="0" step="0.01" className="form-input" value={line.unitPrice}
                      onChange={(e) => updateLine(index, { unitPrice: parseFloat(e.target.value) || 0 })} required />
                  </td>
                  <td>
                    <input type="number" min="0" max="100" step="0.01" className="form-input" value={line.taxRate}
                      onChange={(e) => updateLine(index, { taxRate: parseFloat(e.target.value) || 0 })} required />
                  </td>
                  <td style={{ fontWeight: 600 }}>{formatMoney(lineAmounts(line).subtotal, currency)}</td>
                  <td>
                    <button type="button" onClick={() => removeLine(index)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }} disabled={lines.length === 1} aria-label="Supprimer la ligne">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button type="button" onClick={addLine} className="btn" style={{ marginTop: '1rem', backgroundColor: 'var(--primary-light)', color: 'var(--primary-dark)' }}>
          <Plus size={18} /> Ajouter une ligne
        </button>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <label className="form-label">Notes (affichées sur la facture)</label>
        <textarea className="form-input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Conditions particulières, bon de commande client..." />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
        <div style={{ width: '320px', maxWidth: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', color: 'var(--text-secondary)' }}>
            <span>Total HT</span><span>{formatMoney(totals.subtotal, currency)}</span>
          </div>
          {breakdown.map(b => (
            <div key={b.rate} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', color: 'var(--text-secondary)' }}>
              <span>TVA {b.rate} %</span><span>{formatMoney(b.tax, currency)}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid var(--border-color)', fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-color)' }}>
            <span>Total TTC</span><span>{formatMoney(totals.total, currency)}</span>
          </div>
          <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', padding: '0.75rem 2rem', width: '100%' }} disabled={loading}>
            <Save size={18} /> {loading ? 'Enregistrement...' : 'Enregistrer le brouillon'}
          </button>
        </div>
      </div>
    </form>
  )
}
