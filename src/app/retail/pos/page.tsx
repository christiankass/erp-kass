import { getPosProducts, processPosSale } from "@/app/pos-actions"
import PosInterface from "@/components/pos/PosInterface"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function PosPage() {
  // We filter to only GOODS and SERVICE for Retail
  const allProducts = await getPosProducts()
  const products = allProducts.filter(p => p.type === 'GOODS' || p.type === 'SERVICE')
  const { dict } = await getDictionary()

  const handleCheckout = async (cart: any[], paymentMethod: string) => {
    "use server";
    // Convert cart to CartItem format expected by processPosSale
    const mappedCart = cart.map(item => ({
      productId: item.id,
      quantity: item.quantity,
      unitPrice: item.price
    }))
    return await processPosSale(mappedCart, paymentMethod);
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
