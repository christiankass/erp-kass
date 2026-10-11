"use client"

import { useState } from "react"
import { Plus, X } from "lucide-react"
import { receiveStock } from "@/app/warehouse-actions"
import toast from "react-hot-toast"

export default function ReceiveStockModal({ products, locations }: { products: { id: string, name: string, reference: string | null }[], locations: { id: string, name: string, type: string }[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    
    try {
      await receiveStock(formData)
      toast.success("Marchandises reçues avec succès !")
      setIsOpen(false)
    } catch (error) {
      toast.error((error as Error).message || "Erreur lors de la réception")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Plus size={18} /> Recevoir Stock
      </button>

      {isOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Réception de Marchandises</h2>
              <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="var(--text-secondary)" />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label">Produit</label>
                <select name="productId" className="form-input" required>
                  <option value="">Sélectionnez un produit...</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Réf: {p.reference || '-'})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Emplacement de stockage</label>
                <select name="locationId" className="form-input" required>
                  <option value="">Où stocker la marchandise ?</option>
                  {locations.map(l => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Quantité Reçue</label>
                <input type="number" name="quantity" min="1" className="form-input" required />
              </div>

              <div>
                <label className="form-label">Numéro de Lot (Optionnel)</label>
                <input type="text" name="batchNumber" className="form-input" placeholder="Ex: LOT-2026-X" />
              </div>

              <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                <button type="button" onClick={() => setIsOpen(false)} className="btn btn-secondary">
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Enregistrement...' : 'Valider la réception'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
