import { getSuppliers, getPurchaseOrders, updatePurchaseOrderStatus } from "@/app/purchases-actions"
import Link from "next/link"
import { Alert, Badge, Button, Card, Input, Label, PageHeader, Select, SplitLayout, Textarea, Table, THead, TBody, Tr, Th, Td, EmptyRow, type BadgeTone } from "@/components/ui"
import { formatMoney } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"

const statusMap: Record<string, { label: string; badge: BadgeTone }> = {
  DRAFT:    { label: 'Brouillon', badge: 'warning' },
  SENT:     { label: 'Envoyé',    badge: 'info' },
  RECEIVED: { label: 'Réceptionné', badge: 'success' },
}

export default async function PurchaseOrdersPage() {
  const currency = await getCompanyCurrency()
  const orders = await getPurchaseOrders()
  const suppliers = await getSuppliers()

  return (
    <div>
      <PageHeader title="Bons de Commande" subtitle="Gérez vos commandes fournisseurs" />

      <SplitLayout
        asideWidth="350px"
        aside={
          <Card>
            <h2 className="mb-6 text-[1.1rem] font-bold">Nouveau Bon de Commande</h2>
            {suppliers.length === 0 ? (
              <Alert tone="warning">
                Ajoutez d&apos;abord un <Link href="/purchases/suppliers" className="font-semibold">fournisseur</Link> avant de créer un bon de commande.
              </Alert>
            ) : (
              <form action={async (formData: FormData) => {
                "use server"
                const { createDraftPurchaseOrder } = await import("@/app/purchases-actions")
                await createDraftPurchaseOrder(formData)
              }} className="flex flex-col gap-4">
                <div>
                  <Label htmlFor="po-supplier">Fournisseur *</Label>
                  <Select id="po-supplier" name="supplierId" required>
                    <option value="">-- Choisir un fournisseur --</option>
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="po-ref">Référence interne</Label>
                  <Input id="po-ref" type="text" name="reference" placeholder="BC-2026-001 (auto si vide)" />
                </div>
                <div>
                  <Label htmlFor="po-notes">Notes</Label>
                  <Textarea id="po-notes" name="notes" rows={2} className="min-h-0 resize-y" placeholder="Délai de livraison, conditions..." />
                </div>
                <Button type="submit" className="w-full">Créer le bon de commande</Button>
              </form>
            )}
          </Card>
        }
      >
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">Historique des commandes ({orders.length})</h2>
          <Table>
            <THead>
              <tr>
                <Th>Référence</Th>
                <Th>Fournisseur</Th>
                <Th>Montant</Th>
                <Th>Statut</Th>
                <Th>Date</Th>
                <Th>Action</Th>
              </tr>
            </THead>
            <TBody>
              {orders.map(order => {
                const s = statusMap[order.status] || { label: order.status, badge: 'warning' as const }
                return (
                  <Tr key={order.id}>
                    <Td className="font-semibold whitespace-nowrap">{order.reference}</Td>
                    <Td>{order.supplier.name}</Td>
                    <Td className="whitespace-nowrap">{formatMoney(order.total, currency)}</Td>
                    <Td><Badge tone={s.badge}>{s.label}</Badge></Td>
                    <Td className="text-[0.85rem] whitespace-nowrap text-muted">{new Date(order.createdAt).toLocaleDateString('fr-FR')}</Td>
                    <Td>
                      <div className="flex flex-wrap gap-2">
                        {order.status === 'DRAFT' && (
                          <form action={async () => { "use server"; await updatePurchaseOrderStatus(order.id, 'SENT') }}>
                            <Button type="submit" size="sm" variant="outline">Envoyer</Button>
                          </form>
                        )}
                        {order.status === 'SENT' && (
                          <form action={async () => { "use server"; await updatePurchaseOrderStatus(order.id, 'RECEIVED') }}>
                            <Button type="submit" size="sm" variant="success-soft">Réceptionner</Button>
                          </form>
                        )}
                      </div>
                    </Td>
                  </Tr>
                )
              })}
              {orders.length === 0 && <EmptyRow colSpan={6}>Aucun bon de commande.</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
