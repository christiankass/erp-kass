import { getInvoiceById, getInvoiceFormData } from "@/app/finance-actions"
import InvoiceForm from "@/components/InvoiceForm"
import { notFound, redirect } from "next/navigation"
import { PageHeader } from "@/components/ui"

export default async function EditInvoiceView({ id, basePath }: { id: string; basePath: string }) {
  const [invoice, data] = await Promise.all([getInvoiceById(id), getInvoiceFormData()])
  if (!invoice || !data) notFound()
  if (invoice.status !== 'DRAFT') redirect(`${basePath}/${id}`)

  return (
    <div>
      <PageHeader back={{ href: `${basePath}/${id}`, label: "Retour à la facture" }} title="Modifier le brouillon" className="md:mb-6" />

      <InvoiceForm
        basePath={basePath}
        customers={data.customers}
        products={data.products}
        currency={invoice.currency}
        defaultTaxRate={data.defaultTaxRate} taxEnabled={data.taxEnabled}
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
