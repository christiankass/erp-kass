import { Button, Card, Field, fieldRowClasses, Input, PageHeader, Select } from "@/components/ui"
import { getMedications } from "@/app/pharmacy-actions"
import { getLocations, transferStock } from "@/app/inventory-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function TransfersPage() {
  const products = await getMedications()
  const locations = await getLocations()
  const { dict } = await getDictionary()

  const step = "rounded-control border border-line bg-slate-50 p-4 sm:p-6"
  const stepTitle = "mb-4 text-base font-bold text-primary-dark"

  return (
    <div>
      <PageHeader title={dict.pharmacy.transfersTitle} subtitle={dict.pharmacy.transfersSubtitle} />

      <Card className="mx-auto max-w-[800px]">
        <h2 className="mb-8 text-[1.2rem] font-semibold tracking-tight">{dict.pharmacy.newStockMovement}</h2>

        <form action={transferStock} className="flex flex-col gap-6">
          <div className={step}>
            <h3 className={stepTitle}>{dict.pharmacy.step1}</h3>
            <div className={`grid gap-x-4 md:grid-cols-[2fr_1fr] ${fieldRowClasses}`}>
              <Field label={dict.pharmacy.formProductRequired} htmlFor="tr-product">
                <Select id="tr-product" name="productId" required>
                  <option value="">{dict.pharmacy.selectProduct}</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} {p.reference ? `(${p.reference})` : ''}</option>
                  ))}
                </Select>
              </Field>
              <Field label={dict.pharmacy.formQtyRequired} htmlFor="tr-qty">
                <Input id="tr-qty" type="number" name="quantity" min="1" required defaultValue="1" />
              </Field>
            </div>
          </div>

          <div className={step}>
            <h3 className={stepTitle}>{dict.pharmacy.step2}</h3>
            <div className={`grid items-start gap-x-4 md:grid-cols-[1fr_auto_1fr] ${fieldRowClasses}`}>
              <Field label={dict.pharmacy.formFromLocation} htmlFor="tr-from" hint={dict.pharmacy.leaveEmptyForNewStock}>
                <Select id="tr-from" name="fromLocationId">
                  <option value="">{dict.pharmacy.initialEntry}</option>
                  {locations.map(l => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type})</option>
                  ))}
                </Select>
              </Field>
              <div aria-hidden className="text-center text-slate-400 max-md:rotate-90 md:pt-9">➔</div>
              <Field label={dict.pharmacy.formToLocationRequired} htmlFor="tr-to">
                <Select id="tr-to" name="toLocationId" required>
                  <option value="">{dict.pharmacy.selectLocation}</option>
                  {locations.map(l => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type})</option>
                  ))}
                </Select>
              </Field>
            </div>
          </div>

          <div className="rounded-control border border-brand-200 bg-primary-light p-4 sm:p-6">
            <h3 className="mb-4 text-base font-bold text-primary-dark">{dict.pharmacy.step3}</h3>
            <div className={`grid gap-x-4 md:grid-cols-2 ${fieldRowClasses}`}>
              <Field label={dict.pharmacy.formBatchNumberRequired} htmlFor="tr-batch">
                <Input id="tr-batch" type="text" name="batchNumber" placeholder={dict.pharmacy.phBatchNumber} required />
              </Field>
              <Field label={dict.pharmacy.formExpDateRequired} htmlFor="tr-exp">
                <Input id="tr-exp" type="date" name="expirationDate" required />
              </Field>
            </div>
          </div>

          <Field label={dict.pharmacy.formNotes} htmlFor="tr-notes">
            <Input id="tr-notes" type="text" name="notes" placeholder={dict.pharmacy.phNotes} />
          </Field>

          <Button type="submit" size="lg" className="w-full">{dict.pharmacy.btnSaveMovement}</Button>
        </form>
      </Card>
    </div>
  )
}
