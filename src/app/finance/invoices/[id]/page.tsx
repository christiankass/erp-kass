import InvoiceDetailView from "@/components/invoices/InvoiceDetailView"

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <InvoiceDetailView id={id} basePath="/finance/invoices" />
}
