import { getPosProducts, processPosSale } from "@/app/pos-actions"
import PosInterface from "@/components/pos/PosInterface"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function PosPage() {
  // We filter to only GOODS and SERVICE for Retail
  const allProducts = await getPosProducts()
  const products = allProducts.filter(p => p.type === 'GOODS' || p.type === 'SERVICE')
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
          <h1 className="page-title">{dict.retail.posTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.retail.posSubtitle}</p>
        </div>
      </div>

      <PosInterface products={products} onCheckout={handleCheckout} />
    </div>
  )
}
