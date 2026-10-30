import { getInvoiceById, getInvoiceFormData } from "@/app/finance-actions"
import InvoiceForm from "@/components/InvoiceForm"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"

export default async function EditInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [invoice, data] = await Promise.all([getInvoiceById(id), getInvoiceFormData()])
  if (!invoice || !data) notFound()
  if (invoice.status !== 'DRAFT') redirect(`/finance/invoices/${id}`)

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <Link href={`/finance/invoices/${id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>
            <ArrowLeft size={16} /> Retour à la facture
          </Link>
          <h1 className="page-title">Modifier le brouillon</h1>
        </div>
      </div>

      <InvoiceForm
        customers={data.customers}
        products={data.products}
        currency={invoice.currency}
        defaultTaxRate={data.defaultTaxRate}
        invoiceId={invoice.id}
        initial={{
          customerId: invoice.customerId || '',
          dueDate: invoice.dueDate ? invoice.dueDate.toISOString().slice(0, 10) : '',
          notes: invoice.notes || '',
          lines: invoice.lines.map(l => ({ productId: l.productId, quantity: l.quantity, unitPrice: l.unitPrice, taxRate: l.taxRate }))
        }}
      />
    </div>
  )
}
