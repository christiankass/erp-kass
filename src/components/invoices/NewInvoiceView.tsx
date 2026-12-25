import { getInvoiceFormData } from "@/app/finance-actions"
import InvoiceForm from "@/components/InvoiceForm"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/ui"

export default async function NewInvoiceView({ basePath }: { basePath: string }) {
  const data = await getInvoiceFormData()
  if (!data) notFound()

  return (
    <div>
      <PageHeader back={{ href: basePath, label: "Retour aux factures" }} title="Nouvelle facture" subtitle="La facture est enregistrée en brouillon. Son numéro définitif est attribué à la validation." className="md:mb-6" />

      <InvoiceForm basePath={basePath} customers={data.customers} products={data.products} currency={data.currency} defaultTaxRate={data.defaultTaxRate} taxEnabled={data.taxEnabled} />
    </div>
  )
}
