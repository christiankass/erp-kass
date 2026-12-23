import EditInvoiceView from "@/components/invoices/EditInvoiceView"

export default async function EditInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <EditInvoiceView id={id} basePath="/finance/invoices" />
}
