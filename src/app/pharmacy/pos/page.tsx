import { PageHeader } from "@/components/ui"
import { getPosProducts, processPosSale } from "@/app/pos-actions"
import PosInterface from "@/components/pos/PosInterface"
import { getCompanyCurrency } from "@/lib/company-currency"
import { getCompanyInfo } from "@/app/settings-actions"
import { getCompanyLogoUrl } from "@/lib/company-logo"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function PosPage() {
  const [currency, companyInfo, logoUrl] = await Promise.all([getCompanyCurrency(), getCompanyInfo(), getCompanyLogoUrl()])
  const company = { name: companyInfo?.name || "", address: companyInfo?.address, logoUrl }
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
    <div className="lg:px-4">
      <PageHeader className="mb-0 md:mb-0" title={dict.pharmacy.posTitle} subtitle={dict.pharmacy.posSubtitle} />

      <PosInterface products={products} currency={currency} company={company} onCheckout={handleCheckout} />
    </div>
  )
}
