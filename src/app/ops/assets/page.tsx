import { Badge, Button, Card, Field, Input, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow, CreateDialog, FormActions } from "@/components/ui"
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
          <CreateDialog label={dict.ops.addAsset}>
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
              <FormActions>
                <Button type="submit">{dict.ops.btnSaveAsset}</Button>
              </FormActions>
            </form>
          </CreateDialog>
        }
      />

      <Card>
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="text-[1.1rem] font-bold">{dict.ops.inventoryCount} ({assets.length})</h2>
          <p className="text-sm text-muted">
            {dict.ops.totalValue} : <span className="text-base font-semibold text-primary-dark">{formatMoney(totalValue, currency)}</span>
          </p>
        </div>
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
    </div>
  )
}
