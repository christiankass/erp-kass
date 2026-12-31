"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveQuote } from '@/app/sales-actions'
import { formatMoney, invoiceTotals, quoteTaxedLines } from '@/lib/invoicing'
import { Plus, Trash2, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button, Field, Input, Select, Table, THead, TBody, Th, Td, cardClasses, IconButton } from "@/components/ui"

type Customer = { id: string, name: string }
type Product = { id: string, name: string, price: number }

type QuoteFormProps = {
  customers: Customer[]
  products: Product[]
  currency: string
  /** Taux de TVA de l'entreprise (0 si désactivée), appliqué à la facture issue du devis */
  taxRate: number
}

export default function QuoteForm({ customers, products, currency, taxRate }: QuoteFormProps) {
  const router = useRouter()
  const [customerId, setCustomerId] = useState(customers[0]?.id || "")
  const [lines, setLines] = useState(() => [{ id: Date.now(), productId: "", quantity: 1, unitPrice: 0 }])
  const [loading, setLoading] = useState(false)

  const handleProductChange = (index: number, productId: string) => {
    const product = products.find(p => p.id === productId)
    const newLines = [...lines]
    newLines[index].productId = productId
    if (product) {
      newLines[index].unitPrice = product.price
    }
    setLines(newLines)
  }

  const handleQuantityChange = (index: number, quantity: number) => {
    const newLines = [...lines]
    newLines[index].quantity = quantity
    setLines(newLines)
  }

  const handleUnitPriceChange = (index: number, unitPrice: number) => {
    const newLines = [...lines]
    newLines[index].unitPrice = unitPrice
    setLines(newLines)
  }

  const addLine = () => {
    setLines([...lines, { id: Date.now(), productId: "", quantity: 1, unitPrice: 0 }])
  }

  const removeLine = (index: number) => {
    if (lines.length > 1) {
      const newLines = lines.filter((_, i) => i !== index)
      setLines(newLines)
    }
  }

  // Mêmes calculs que la page du devis et la facture issue de sa conversion
  const totals = invoiceTotals(quoteTaxedLines(lines, taxRate))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    if (!customerId) return toast.error('Veuillez sélectionner un client')
    if (lines.some(l => !l.productId)) return toast.error('Veuillez sélectionner un produit pour toutes les lignes')

    setLoading(true)
    
    const payload = {
      customerId,
      total: totals.subtotal,
      lines: lines.map(l => ({
        productId: l.productId,
        quantity: l.quantity,
        unitPrice: l.unitPrice
      }))
    }

    try {
      await saveQuote(payload)
      router.push('/sales/quotes')
      router.refresh()
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde du devis')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className={cardClasses}>
      <Field label="Client" htmlFor="quote-customer" className="mb-8">
        <Select id="quote-customer" value={customerId} onChange={(e) => setCustomerId(e.target.value)} required>
          <option value="" disabled>-- Sélectionner un client --</option>
          {customers.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
      </Field>

      <div className="mb-6">
        <h3 className="mb-4 text-[1.1rem] font-semibold">Lignes du Devis</h3>

        <Table stackOnMobile="lg">
          <THead>
            <tr>
              <Th>Produit</Th>
              <Th className="w-[120px]">Quantité</Th>
              <Th className="w-[150px]">Prix Unitaire</Th>
              <Th className="w-[150px]">Total Ligne</Th>
              <Th className="w-[60px]"><span className="sr-only">Actions</span></Th>
            </tr>
          </THead>
          <TBody>
            {lines.map((line, index) => (
              <tr key={line.id}>
                <Td>
                  <Select className="min-w-48" value={line.productId} onChange={(e) => handleProductChange(index, e.target.value)} required aria-label="Produit">
                    <option value="" disabled>Choisir un produit...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </Select>
                </Td>
                <Td>
                  <Input type="number" min="1" className="min-w-20" value={line.quantity} aria-label="Quantité"
                    onChange={(e) => handleQuantityChange(index, parseInt(e.target.value) || 0)} required />
                </Td>
                <Td>
                  <div className="flex items-center gap-2">
                    <Input type="number" step="0.01" className="min-w-24" value={line.unitPrice} aria-label="Prix unitaire"
                      onChange={(e) => handleUnitPriceChange(index, parseFloat(e.target.value) || 0)} required />
                    <span className="text-[0.85rem] text-muted">{currency}</span>
                  </div>
                </Td>
                <Td className="font-semibold whitespace-nowrap">
                  {formatMoney(line.quantity * line.unitPrice, currency)}
                </Td>
                <Td>
                  <IconButton label="Supprimer la ligne" tone="danger" size="sm" onClick={() => removeLine(index)} disabled={lines.length === 1}>
                    <Trash2 size={18} />
                  </IconButton>
                </Td>
              </tr>
            ))}
          </TBody>
        </Table>

        <Button variant="primary-soft" onClick={addLine} className="mt-4">
          <Plus size={18} /> Ajouter une ligne
        </Button>
      </div>

      <div className="mt-8 flex justify-end border-t border-line pt-6">
        <div className="text-right">
          <dl className="mb-2 grid grid-cols-[auto_auto] justify-end gap-x-6 gap-y-1 text-muted">
            <dt>Total HT</dt>
            <dd className="whitespace-nowrap">{formatMoney(totals.subtotal, currency)}</dd>
            <dt>{taxRate > 0 ? `TVA ${taxRate} %` : 'TVA'}</dt>
            <dd className="whitespace-nowrap">{taxRate > 0 ? formatMoney(totals.taxTotal, currency) : 'Non applicable'}</dd>
          </dl>
          <div className="mb-1 text-muted">Total TTC du devis</div>
          <div className="text-[1.75rem] font-semibold tracking-tight wrap-break-word text-primary">
            {formatMoney(totals.total, currency)}
          </div>
          <Button type="submit" size="lg" className="mt-6" disabled={loading}>
            <Save size={18} /> {loading ? 'Enregistrement...' : 'Enregistrer le Devis'}
          </Button>
        </div>
      </div>
    </form>
  )
}
