import { Badge, Button, Card, Field, FieldGrid, Input, PageHeader, Select, SplitLayout, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { cn } from "@/lib/cn"
import { getMedications, createMedication } from "@/app/pharmacy-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"
import { formatMoney } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"

export default async function ProductsPage() {
  const currency = await getCompanyCurrency()
  const products = await getMedications()
  const { dict } = await getDictionary()

  return (
    <div>
      <PageHeader title={dict.pharmacy.catalogTitle} subtitle={dict.pharmacy.catalogSubtitle} />

      <SplitLayout
        asideWidth="300px"
        aside={
          <Card>
            <h2 className="mb-4 text-xl font-semibold">{dict.pharmacy.newMedication}</h2>
            <form action={createMedication}>
              <Field label={dict.pharmacy.formTradeName} htmlFor="md-name">
                <Input id="md-name" type="text" name="name" placeholder={dict.pharmacy.phTradeName} required />
              </Field>
              <Field label={dict.pharmacy.formGenericName} htmlFor="md-generic">
                <Input id="md-generic" type="text" name="genericName" placeholder={dict.pharmacy.phGenericName} />
              </Field>
              <Field label={dict.pharmacy.formFamily} htmlFor="md-family">
                <Input id="md-family" type="text" name="therapeuticFamily" placeholder={dict.pharmacy.phFamily} />
              </Field>
              <FieldGrid>
                <Field label={dict.pharmacy.formForm} htmlFor="md-form">
                  <Select id="md-form" name="form">
                    <option value="">{dict.pharmacy.select}</option>
                    <option value="Comprimé">{dict.pharmacy.formPill}</option>
                    <option value="Gélule">{dict.pharmacy.formCapsule}</option>
                    <option value="Sirop">{dict.pharmacy.formSyrup}</option>
                    <option value="Injectable">{dict.pharmacy.formInjectable}</option>
                    <option value="Pommade">{dict.pharmacy.formOintment}</option>
                    <option value="Sachet">{dict.pharmacy.formSachet}</option>
                    <option value="Suppositoire">{dict.pharmacy.formSuppository}</option>
                  </Select>
                </Field>
                <Field label={dict.pharmacy.formDosage} htmlFor="md-dosage">
                  <Input id="md-dosage" type="text" name="dosage" placeholder={dict.pharmacy.phDosage} />
                </Field>
              </FieldGrid>
              <Field label={dict.pharmacy.formManufacturer} htmlFor="md-manufacturer">
                <Input id="md-manufacturer" type="text" name="manufacturer" placeholder={dict.pharmacy.phManufacturer} />
              </Field>
              <Field label={`${dict.pharmacy.formPrice} (${currency})`} htmlFor="md-price">
                <Input id="md-price" type="number" step="0.01" name="price" required />
              </Field>
              <Field label={dict.pharmacy.formMinStockAlert} htmlFor="md-min">
                <Input id="md-min" type="number" name="minStock" defaultValue="10" />
              </Field>
              <Button type="submit" className="mt-4 w-full">{dict.pharmacy.btnAddMedication}</Button>
            </form>
          </Card>
        }
      >
        <Card>
          <h2 className="mb-4 text-xl font-semibold">{dict.pharmacy.medicationsList}</h2>
          <Table>
            <THead>
              <tr>
                <Th>{dict.pharmacy.tableName}</Th>
                <Th>{dict.pharmacy.tableGenericName}</Th>
                <Th>{dict.pharmacy.tableFormDosage}</Th>
                <Th>{dict.pharmacy.tableFamily}</Th>
                <Th>{dict.pharmacy.tablePrice}</Th>
                <Th>{dict.pharmacy.tableGlobalStock}</Th>
              </tr>
            </THead>
            <TBody>
              {products.map(product => {
                const totalStock = product.stocks ? product.stocks.reduce((acc: number, s: { quantity: number }) => acc + s.quantity, 0) : 0;
                const isLowStock = totalStock <= product.minStock;

                return (
                  <Tr key={product.id}>
                    <Td className="font-semibold">{product.name}</Td>
                    <Td className="text-muted">{product.genericName || '-'}</Td>
                    <Td>{product.form || ''} {product.dosage || ''}</Td>
                    <Td><Badge tone="neutral">{product.therapeuticFamily || dict.pharmacy.familyOther}</Badge></Td>
                    <Td className="whitespace-nowrap">{formatMoney(product.price, currency)}</Td>
                    <Td>
                      <span className={cn("rounded-full px-2 py-0.5 font-semibold whitespace-nowrap", isLowStock ? "bg-red-50 text-red-500" : "bg-green-50 text-green-600")}>
                        {totalStock} {isLowStock && '⚠️'}
                      </span>
                    </Td>
                  </Tr>
                )
              })}
              {products.length === 0 && <EmptyRow colSpan={6}>{dict.pharmacy.noMedications}</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
