import { getInvoiceFormData } from "@/app/finance-actions"
import InvoiceForm from "@/components/InvoiceForm"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"

export default async function NewInvoiceView({ basePath }: { basePath: string }) {
  const data = await getInvoiceFormData()
  if (!data) notFound()

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <Link href={basePath} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>
            <ArrowLeft size={16} /> Retour aux factures
          </Link>
          <h1 className="page-title">Nouvelle facture</h1>
          <p style={{ color: 'var(--text-secondary)' }}>La facture est enregistrée en brouillon. Son numéro définitif est attribué à la validation.</p>
        </div>
      </div>

      <InvoiceForm basePath={basePath} customers={data.customers} products={data.products} currency={data.currency} defaultTaxRate={data.defaultTaxRate} />
    </div>
  )
}
