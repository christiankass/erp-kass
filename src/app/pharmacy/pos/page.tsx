import { getPosProducts, processPosSale } from "@/app/pos-actions"
import PosInterface from "@/components/pos/PosInterface"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function PosPage() {
  const allProducts = await getPosProducts()
  // Pharmacy uses MEDICINE type (or anything if they sell accessories, but let's just use all available)
  const products = allProducts.filter(p => p.type === 'MEDICINE' || p.type === 'GOODS')
  const { dict } = await getDictionary()

  const handleCheckout = async (cart: { productId: string, quantity: number }[], paymentMethod: string) => {
    "use server"
    // Le prix est relu côté serveur dans processPosSale
    return await processPosSale(cart.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: 0
    })), paymentMethod)
  }

  return (
    <div style={{ padding: '0 1rem' }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">{dict.pharmacy.posTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.pharmacy.posSubtitle}</p>
        </div>
      </div>

      <PosInterface products={products} onCheckout={handleCheckout} />
    </div>
  )
}
