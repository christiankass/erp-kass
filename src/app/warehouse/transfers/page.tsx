import { Button, Card, Field, fieldRowClasses, Input, PageHeader, Select } from "@/components/ui"
import { getProductsForWarehouse, transferStock } from "@/app/warehouse-actions"
import { getLocations } from "@/app/inventory-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function TransfersPage() {
  const products = await getProductsForWarehouse()
  const locations = await getLocations()
  const { dict } = await getDictionary()

  const step = "rounded-control border border-line bg-slate-50 p-4 sm:p-6"
  const stepTitle = "mb-4 text-base font-bold text-primary-dark"

  return (
    <div>
      <PageHeader title={dict.warehouse.transfersTitle} subtitle={dict.warehouse.transfersSubtitle} />

      <Card className="mx-auto max-w-[800px]">
        <h2 className="mb-8 text-[1.2rem] font-semibold tracking-tight">{dict.warehouse.newStockMovement}</h2>

        <form action={transferStock} className="flex flex-col gap-6">
          <div className={step}>
            <h3 className={stepTitle}>{dict.warehouse.step1}</h3>
            <div className={`grid gap-x-4 md:grid-cols-[2fr_1fr] ${fieldRowClasses}`}>
              <Field label={dict.warehouse.formProductRequired} htmlFor="tr-product">
                <Select id="tr-product" name="productId" required>
                  <option value="">{dict.warehouse.selectProduct}</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} {p.reference ? `(${p.reference})` : ''}</option>
                  ))}
                </Select>
              </Field>
              <Field label={dict.warehouse.formQtyRequired} htmlFor="tr-qty">
                <Input id="tr-qty" type="number" name="quantity" min="1" required defaultValue="1" />
              </Field>
            </div>
          </div>

          <div className={step}>
            <h3 className={stepTitle}>{dict.warehouse.step2}</h3>
            <div className={`grid items-start gap-x-4 md:grid-cols-[1fr_auto_1fr] ${fieldRowClasses}`}>
              <Field label={dict.warehouse.formFromLocation} htmlFor="tr-from" hint={dict.warehouse.leaveEmptyForNewStock}>
                <Select id="tr-from" name="fromLocationId">
                  <option value="">{dict.warehouse.initialEntry}</option>
                  {locations.map(l => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type})</option>
                  ))}
                </Select>
              </Field>
              <div aria-hidden className="text-center text-slate-400 max-md:rotate-90 md:pt-9">➔</div>
              <Field label={dict.warehouse.formToLocationRequired} htmlFor="tr-to">
                <Select id="tr-to" name="toLocationId" required>
                  <option value="">{dict.warehouse.selectLocation}</option>
                  {locations.map(l => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type})</option>
                  ))}
                </Select>
              </Field>
            </div>
          </div>

          <div className={step}>
            <h3 className={stepTitle}>{dict.warehouse.step3Lots}</h3>
            <div className={`grid gap-x-4 md:grid-cols-2 ${fieldRowClasses}`}>
              <Field label={dict.warehouse.formBatchNumber} htmlFor="tr-batch">
                <Input id="tr-batch" type="text" name="batchNumber" placeholder={dict.warehouse.phBatchNumber} />
              </Field>
              <Field label={dict.warehouse.formExpDate} htmlFor="tr-exp">
                <Input id="tr-exp" type="date" name="expirationDate" />
              </Field>
            </div>
          </div>

          <Field label={dict.warehouse.formNotes} htmlFor="tr-notes">
            <Input id="tr-notes" type="text" name="notes" placeholder={dict.warehouse.phNotes} />
          </Field>

          <Button type="submit" size="lg" className="w-full">{dict.warehouse.btnSaveMovement}</Button>
        </form>
      </Card>
    </div>
  )
}
