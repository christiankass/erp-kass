import { Badge, Button, Card, Field, Input, PageHeader, SplitLayout, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { getAssets, createAsset, deleteAsset } from "@/app/ops-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"
import { formatMoney } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"

export default async function AssetsPage() {
  const currency = await getCompanyCurrency()
  const assets = await getAssets()
  const totalValue = assets.reduce((sum, a) => sum + (a.value ?? 0), 0)
  const { dict } = await getDictionary()

  return (
    <div>
      <PageHeader
        title={dict.ops.assetsTitle}
        subtitle={dict.ops.assetsSubtitle}
        actions={
          <Card className="px-6 py-4 text-center">
            <div className="text-[0.8rem] font-semibold text-muted uppercase">{dict.ops.totalValue}</div>
            <div className="text-2xl font-semibold tracking-tight text-primary-dark">
              {formatMoney(totalValue, currency)}
            </div>
          </Card>
        }
      />

      <SplitLayout
        asideWidth="320px"
        aside={
          <Card>
            <h2 className="mb-6 text-[1.1rem] font-bold">{dict.ops.addAsset}</h2>
            <form action={createAsset}>
              <Field label={dict.ops.formNameModelRequired} htmlFor="as-name">
                <Input id="as-name" type="text" name="name" placeholder={dict.ops.phNameModel} required />
              </Field>
              <Field label={dict.ops.formCategory} htmlFor="as-cat">
                <Input id="as-cat" type="text" name="category" placeholder={dict.ops.phCategory} />
              </Field>
              <Field label={`${dict.ops.formPurchaseValueRequired} (${currency}) *`} htmlFor="as-value">
                <Input id="as-value" type="number" step="0.01" min="0" name="value" placeholder={dict.ops.phPurchaseValue} required />
              </Field>
              <Button type="submit" className="w-full">{dict.ops.btnSaveAsset}</Button>
            </form>
          </Card>
        }
      >
        <Card>
          <h2 className="mb-6 text-[1.1rem] font-bold">{dict.ops.inventoryCount} ({assets.length})</h2>
          <Table>
            <THead>
              <tr>
                <Th>{dict.ops.tableEquipment}</Th>
                <Th>{dict.ops.tableCategory}</Th>
                <Th>{dict.ops.tableValue}</Th>
                <Th>{dict.ops.tableAction}</Th>
              </tr>
            </THead>
            <TBody>
              {assets.map(asset => (
                <Tr key={asset.id}>
                  <Td className="font-semibold">{asset.name}</Td>
                  <Td><Badge tone="info">{asset.category || dict.ops.uncategorized}</Badge></Td>
                  <Td className="font-medium whitespace-nowrap">
                    {formatMoney(asset.value ?? 0, currency)}
                  </Td>
                  <Td>
                    <form action={async () => { "use server"; await deleteAsset(asset.id) }}>
                      <Button type="submit" variant="danger-ghost" size="sm">{dict.ops.btnRemove}</Button>
                    </form>
                  </Td>
                </Tr>
              ))}
              {assets.length === 0 && <EmptyRow colSpan={4}>{dict.ops.noAssets}</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
