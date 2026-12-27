import InvoiceListView from "@/components/invoices/InvoiceListView"

export default async function InvoicesPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams
  return <InvoiceListView basePath="/finance/invoices" status={status} q={q} />
}
