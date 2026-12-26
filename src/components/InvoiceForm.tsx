"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveInvoiceDraft } from '@/app/finance-actions'
import { formatMoney, invoiceTotals, lineAmounts, taxBreakdown } from '@/lib/invoicing'
import { Plus, Trash2, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button, Field, Input, Label, Select, Textarea, Table, THead, TBody, Th, Td, cardClasses } from "@/components/ui"

type Customer = { id: string, name: string }
type Product = { id: string, name: string, price: number }
type Line = { key: number, productId: string, quantity: number, unitPrice: number, taxRate: number }

type InvoiceFormProps = {
  customers: Customer[]
  products: Product[]
  currency: string
  defaultTaxRate: number
  /** TVA désactivée dans les paramètres : colonne masquée, lignes à 0 % */
  taxEnabled?: boolean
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

export default function InvoiceForm({ customers, products, currency, defaultTaxRate, taxEnabled = true, basePath = '/finance/invoices', invoiceId, initial }: InvoiceFormProps) {
  const router = useRouter()
  const newLineRate = taxEnabled ? defaultTaxRate : 0
  const [customerId, setCustomerId] = useState(initial?.customerId || "")
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? defaultDueDate())
  const [notes, setNotes] = useState(initial?.notes || "")
  const [lines, setLines] = useState<Line[]>(() =>
    initial?.lines.length
      ? initial.lines.map((l, i) => ({ key: i, ...l, taxRate: taxEnabled ? l.taxRate : 0 }))
      : [{ key: 0, productId: "", quantity: 1, unitPrice: 0, taxRate: newLineRate }]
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
    setLines([...lines, { key: Math.max(...lines.map(l => l.key)) + 1, productId: "", quantity: 1, unitPrice: 0, taxRate: newLineRate }])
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
    <form onSubmit={handleSubmit} className={cardClasses}>
      <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <Label htmlFor="inv-customer">Client *</Label>
          <Select id="inv-customer" value={customerId} onChange={(e) => setCustomerId(e.target.value)} required>
            <option value="" disabled>-- Sélectionner un client --</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="inv-due">Date d&apos;échéance</Label>
          <Input id="inv-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
      </div>

      <div className="mb-6">
        <h3 className="mb-4 text-[1.1rem] font-semibold">Lignes de la facture</h3>

        <Table stackOnMobile="lg">
          <THead>
            <tr>
              <Th>Produit / Service</Th>
              <Th className="w-[100px]">Quantité</Th>
              <Th className="w-[150px]">Prix unitaire HT</Th>
              {taxEnabled && <Th className="w-[100px]">TVA %</Th>}
              <Th className="w-[160px]">Total HT</Th>
              <Th className="w-[50px]"><span className="sr-only">Actions</span></Th>
            </tr>
          </THead>
          <TBody>
            {lines.map((line, index) => (
              <tr key={line.key}>
                <Td>
                  <Select className="min-w-48" value={line.productId} onChange={(e) => handleProductChange(index, e.target.value)} required aria-label="Produit">
                    <option value="" disabled>Choisir un produit...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </Select>
                </Td>
                <Td>
                  <Input type="number" min="1" step="1" className="min-w-20" value={line.quantity} aria-label="Quantité"
                    onChange={(e) => updateLine(index, { quantity: parseInt(e.target.value) || 0 })} required />
                </Td>
                <Td>
                  <Input type="number" min="0" step="0.01" className="min-w-28" value={line.unitPrice} aria-label="Prix unitaire HT"
                    onChange={(e) => updateLine(index, { unitPrice: parseFloat(e.target.value) || 0 })} required />
                </Td>
                {taxEnabled && (
                  <Td>
                    <Input type="number" min="0" max="100" step="0.01" className="min-w-20" value={line.taxRate} aria-label="TVA %"
                      onChange={(e) => updateLine(index, { taxRate: parseFloat(e.target.value) || 0 })} required />
                  </Td>
                )}
                <Td className="font-semibold whitespace-nowrap">{formatMoney(lineAmounts(line).subtotal, currency)}</Td>
                <Td>
                  <button type="button" onClick={() => removeLine(index)} className="cursor-pointer p-1 text-red-500 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40" disabled={lines.length === 1} aria-label="Supprimer la ligne">
                    <Trash2 size={18} />
                  </button>
                </Td>
              </tr>
            ))}
          </TBody>
        </Table>

        <Button variant="primary-soft" onClick={addLine} className="mt-4">
          <Plus size={18} /> Ajouter une ligne
        </Button>
      </div>

      <Field label="Notes (affichées sur la facture)" htmlFor="inv-notes" className="mb-6">
        <Textarea id="inv-notes" rows={2} className="min-h-0" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Conditions particulières, bon de commande client..." />
      </Field>

      <div className="flex justify-end border-t border-line pt-6">
        <div className="w-full max-w-[320px]">
          <div className="flex justify-between py-1.5 text-muted">
            <span>Total HT</span><span>{formatMoney(totals.subtotal, currency)}</span>
          </div>
          {!taxEnabled && (
            <div className="flex justify-between py-1.5 text-muted">
              <span>TVA</span><span>Non appliquée</span>
            </div>
          )}
          {breakdown.map(b => (
            <div key={b.rate} className="flex justify-between py-1.5 text-muted">
              <span>TVA {b.rate} %</span><span>{formatMoney(b.tax, currency)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-line py-3 text-[1.4rem] font-extrabold text-primary">
            <span>Total TTC</span><span>{formatMoney(totals.total, currency)}</span>
          </div>
          <Button type="submit" size="lg" className="mt-4 w-full" disabled={loading}>
            <Save size={18} /> {loading ? 'Enregistrement...' : 'Enregistrer le brouillon'}
          </Button>
        </div>
      </div>
    </form>
  )
}
