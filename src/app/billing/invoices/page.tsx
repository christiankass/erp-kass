import InvoiceListView from "@/components/invoices/InvoiceListView"

export default async function InvoicesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams
  return <InvoiceListView basePath="/billing/invoices" status={status} />
}
