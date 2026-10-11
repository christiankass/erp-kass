"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveQuote } from '@/app/sales-actions'
import { Plus, Trash2, Save } from 'lucide-react'
import toast from 'react-hot-toast'

type Customer = { id: string, name: string }
type Product = { id: string, name: string, price: number }

type QuoteFormProps = {
  customers: Customer[]
  products: Product[]
}

export default function QuoteForm({ customers, products }: QuoteFormProps) {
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

  const calculateTotal = () => {
    return lines.reduce((acc, line) => acc + (line.quantity * line.unitPrice), 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    if (!customerId) return toast.error('Veuillez sélectionner un client')
    if (lines.some(l => !l.productId)) return toast.error('Veuillez sélectionner un produit pour toutes les lignes')

    setLoading(true)
    
    const payload = {
      customerId,
      total: calculateTotal(),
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
    <form onSubmit={handleSubmit} className="card">
      <div style={{ marginBottom: '2rem' }}>
        <label className="form-label">Client</label>
        <select 
          className="form-select" 
          value={customerId} 
          onChange={(e) => setCustomerId(e.target.value)}
          required
        >
          <option value="" disabled>-- Sélectionner un client --</option>
          {customers.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Lignes du Devis</h3>
        
        <div className="erp-table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Produit</th>
                <th style={{ width: '120px' }}>Quantité</th>
                <th style={{ width: '150px' }}>Prix Unitaire</th>
                <th style={{ width: '150px' }}>Total Ligne</th>
                <th style={{ width: '60px' }}></th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => (
                <tr key={line.id}>
                  <td>
                    <select 
                      className="form-select" 
                      value={line.productId} 
                      onChange={(e) => handleProductChange(index, e.target.value)}
                      required
                    >
                      <option value="" disabled>Choisir un produit...</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input 
                      type="number" 
                      min="1" 
                      className="form-input" 
                      value={line.quantity} 
                      onChange={(e) => handleQuantityChange(index, parseInt(e.target.value) || 0)}
                      required
                    />
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input 
                        type="number" 
                        step="0.01"
                        className="form-input" 
                        value={line.unitPrice} 
                        onChange={(e) => handleUnitPriceChange(index, parseFloat(e.target.value) || 0)}
                        required
                      />
                      <span>€</span>
                    </div>
                  </td>
                  <td style={{ fontWeight: 600 }}>
                    {(line.quantity * line.unitPrice).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                  </td>
                  <td>
                    <button type="button" onClick={() => removeLine(index)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }} disabled={lines.length === 1}>
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <button 
          type="button" 
          onClick={addLine}
          className="btn" 
          style={{ marginTop: '1rem', backgroundColor: 'var(--primary-light)', color: 'var(--primary-dark)' }}
        >
          <Plus size={18} /> Ajouter une ligne
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginTop: '2rem' }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Total du devis</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary-color)' }}>
            {calculateTotal().toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ marginTop: '1.5rem', padding: '0.75rem 2rem' }}
            disabled={loading}
          >
            <Save size={18} /> {loading ? 'Enregistrement...' : 'Enregistrer le Devis'}
          </button>
        </div>
      </div>
    </form>
  )
}
