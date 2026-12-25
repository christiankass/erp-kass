import { getInventoryTransactions, createInventoryTransaction } from "@/app/purchases-actions"
import { getProducts } from "@/app/sales-actions"
import { Alert, Badge, Button, Card, Input, Label, PageHeader, Select, SplitLayout, Table, THead, TBody, Tr, Th, Td, EmptyRow, type BadgeTone } from "@/components/ui"
import { cn } from "@/lib/cn"

const typeMap: Record<string, { label: string; tone: BadgeTone }> = {
  PURCHASE:   { label: 'Entrée fournisseur', tone: 'success' },
  SALE:       { label: 'Sortie client',       tone: 'danger' },
  ADJUSTMENT: { label: 'Ajustement',          tone: 'warning' },
}

export default async function InventoryTransactionsPage() {
  const transactions = await getInventoryTransactions()
  const products = await getProducts()

  return (
    <div>
      <PageHeader title="Mouvements de Stock" subtitle="Historique des entrées, sorties et ajustements" />

      <SplitLayout
        asideWidth="320px"
        aside={
          <Card>
            <h2 className="mb-6 text-[1.1rem] font-bold">Nouvel Ajustement</h2>
            {products.length === 0 ? (
              <Alert tone="warning">
                Aucun produit dans votre catalogue. Ajoutez-en d&apos;abord dans <strong>Ventes → Produits</strong>.
              </Alert>
            ) : (
              <form action={createInventoryTransaction} className="flex flex-col gap-4">
                <div>
                  <Label htmlFor="tx-product">Produit *</Label>
                  <Select id="tx-product" name="productId" required>
                    <option value="">-- Choisir un produit --</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} — Stock actuel : {p.stock}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="tx-qty">Quantité (+ entrée / - sortie) *</Label>
                  <Input id="tx-qty" type="number" name="quantity" placeholder="+10 ou -5" required />
                </div>
                <div>
                  <Label htmlFor="tx-type">Type de mouvement *</Label>
                  <Select id="tx-type" name="type" required>
                    <option value="ADJUSTMENT">Ajustement Manuel</option>
                    <option value="PURCHASE">Réception Fournisseur</option>
                    <option value="SALE">Sortie Client</option>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="tx-desc">Motif</Label>
                  <Input id="tx-desc" type="text" name="description" placeholder="Raison du mouvement..." />
                </div>
                <Button type="submit" className="mt-2 w-full">Enregistrer le mouvement</Button>
              </form>
            )}
          </Card>
        }
      >
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">Historique ({transactions.length})</h2>
          <Table>
            <THead>
              <tr>
                <Th>Date</Th>
                <Th>Produit</Th>
                <Th>Type</Th>
                <Th>Quantité</Th>
                <Th>Motif</Th>
              </tr>
            </THead>
            <TBody>
              {transactions.map(t => {
                const m = typeMap[t.type] || { label: t.type, tone: 'neutral' as const }
                return (
                  <Tr key={t.id}>
                    <Td className="text-[0.85rem] whitespace-nowrap text-muted">{new Date(t.createdAt).toLocaleDateString('fr-FR')}</Td>
                    <Td className="font-semibold">{t.product.name}</Td>
                    <Td><Badge tone={m.tone} dot={false} className="rounded">{m.label}</Badge></Td>
                    <Td className={cn("text-base font-bold", t.quantity > 0 ? "text-green-800" : "text-red-800")}>
                      {t.quantity > 0 ? `+${t.quantity}` : t.quantity}
                    </Td>
                    <Td className="text-[0.85rem] text-muted">{t.description || '—'}</Td>
                  </Tr>
                )
              })}
              {transactions.length === 0 && <EmptyRow colSpan={5}>Aucun mouvement enregistré.</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
