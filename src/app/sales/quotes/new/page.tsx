import { getCustomers, getProducts } from "@/app/sales-actions"
import QuoteForm from "@/components/QuoteForm"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default async function NewQuotePage() {
  const customers = await getCustomers()
  const products = await getProducts()

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <Link href="/sales/quotes" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>
            <ArrowLeft size={16} /> Retour aux devis
          </Link>
          <h1 className="page-title">Nouveau Devis</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Création d&apos;une nouvelle proposition commerciale</p>
        </div>
      </div>

      <QuoteForm customers={customers} products={products} />
    </div>
  )
}
