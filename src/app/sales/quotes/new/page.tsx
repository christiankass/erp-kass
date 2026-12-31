import { getCustomers, getProducts, getQuoteTaxRate } from "@/app/sales-actions"
import QuoteForm from "@/components/QuoteForm"
import { PageHeader } from "@/components/ui"
import { getCompanyCurrency } from "@/lib/company-currency"

export default async function NewQuotePage() {
  const customers = await getCustomers()
  const products = await getProducts()
  const currency = await getCompanyCurrency()
  const taxRate = await getQuoteTaxRate()

  return (
    <div>
      <PageHeader back={{ href: "/sales/quotes", label: "Retour aux devis" }} title="Nouveau Devis" subtitle="Création d'une nouvelle proposition commerciale" className="md:mb-6" />

      <QuoteForm customers={customers} products={products} currency={currency} taxRate={taxRate} />
    </div>
  )
}
