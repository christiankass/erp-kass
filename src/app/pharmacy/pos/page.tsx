import { getPosProducts, processPosSale } from "@/app/pos-actions"
import PosInterface from "@/components/pos/PosInterface"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function PosPage() {
  const allProducts = await getPosProducts()
  // Pharmacy uses MEDICINE type (or anything if they sell accessories, but let's just use all available)
  const products = allProducts.filter(p => p.type === 'MEDICINE' || p.type === 'GOODS')
  const { dict } = await getDictionary()

  const handleCheckout = async (cart: any[], paymentMethod: string) => {
    "use server"
    const mappedCart = cart.map(item => ({
      productId: item.id,
      quantity: item.quantity,
      unitPrice: item.price
    }))
    await processPosSale(mappedCart, paymentMethod)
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
