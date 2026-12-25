"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button, Input, Label, Modal, Select } from "@/components/ui"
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
      <Button onClick={() => setIsOpen(true)}>
        <Plus size={18} /> Recevoir Stock
      </Button>

      <Modal open={isOpen} onClose={() => setIsOpen(false)} title="Réception de Marchandises">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <Label htmlFor="rs-product">Produit</Label>
            <Select id="rs-product" name="productId" required>
              <option value="">Sélectionnez un produit...</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name} (Réf: {p.reference || '-'})</option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="rs-location">Emplacement de stockage</Label>
            <Select id="rs-location" name="locationId" required>
              <option value="">Où stocker la marchandise ?</option>
              {locations.map(l => (
                <option key={l.id} value={l.id}>{l.name} ({l.type})</option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="rs-qty">Quantité Reçue</Label>
            <Input id="rs-qty" type="number" name="quantity" min="1" required />
          </div>

          <div>
            <Label htmlFor="rs-batch">Numéro de Lot (Optionnel)</Label>
            <Input id="rs-batch" type="text" name="batchNumber" placeholder="Ex: LOT-2026-X" />
          </div>

          <div className="mt-4 flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsOpen(false)}>Annuler</Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Enregistrement...' : 'Valider la réception'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
