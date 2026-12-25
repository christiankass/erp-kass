import { Badge, Button, Card, Field, Input, PageHeader, Select, SplitLayout, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { cn } from "@/lib/cn"
import { getRetailProducts, createRetailProduct } from "@/app/retail-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"
import { formatMoney } from "@/lib/invoicing"
import { getCompanyCurrency } from "@/lib/company-currency"

export default async function ProductsPage() {
  const currency = await getCompanyCurrency()
  const products = await getRetailProducts()
  const { dict } = await getDictionary()

  return (
    <div>
      <PageHeader title={dict.retail.catalogTitle} subtitle={dict.retail.catalogSubtitle} />

      <SplitLayout
        asideWidth="300px"
        aside={
          <Card>
            <h2 className="mb-4 text-xl font-semibold">{dict.retail.addItem}</h2>
            <form action={createRetailProduct}>
              <Field label={dict.retail.formName} htmlFor="rp-name">
                <Input id="rp-name" type="text" name="name" required />
              </Field>
              <Field label={dict.retail.formRef} htmlFor="rp-ref">
                <Input id="rp-ref" type="text" name="reference" />
              </Field>
              <Field label={dict.retail.formType} htmlFor="rp-type">
                <Select id="rp-type" name="type">
                  <option value="GOODS">{dict.retail.formMaterial}</option>
                  <option value="SERVICE">{dict.retail.typeService}</option>
                </Select>
              </Field>
              <Field label={`${dict.retail.formPrice} (${currency})`} htmlFor="rp-price">
                <Input id="rp-price" type="number" step="0.01" name="price" required />
              </Field>
              <Field label={dict.retail.formMinStock} htmlFor="rp-min">
                <Input id="rp-min" type="number" name="minStock" defaultValue="0" />
              </Field>
              <Button type="submit" className="mt-4 w-full">{dict.retail.btnAdd}</Button>
            </form>
          </Card>
        }
      >
        <Card>
          <h2 className="mb-4 text-xl font-semibold">{dict.retail.itemsList}</h2>
          <Table>
            <THead>
              <tr>
                <Th>{dict.retail.tableRef}</Th>
                <Th>{dict.retail.tableName}</Th>
                <Th>{dict.retail.tableType}</Th>
                <Th>{dict.retail.tablePrice}</Th>
                <Th>{dict.retail.tableStock}</Th>
              </tr>
            </THead>
            <TBody>
              {products.map(product => (
                <Tr key={product.id}>
                  <Td className="text-[0.85rem] text-muted">{product.reference || '-'}</Td>
                  <Td className="font-medium">{product.name}</Td>
                  <Td>
                    <Badge tone={product.type === 'SERVICE' ? 'info' : 'neutral'}>
                      {product.type === 'SERVICE' ? dict.retail.typeService : dict.retail.typeArticle}
                    </Badge>
                  </Td>
                  <Td className="whitespace-nowrap">{formatMoney(product.price, currency)}</Td>
                  <Td>
                    {product.type === 'SERVICE' ? (
                      <span className="text-muted">—</span>
                    ) : (
                      <span className={cn(product.stock <= product.minStock && "font-semibold text-red-500")}>{product.stock}</span>
                    )}
                  </Td>
                </Tr>
              ))}
              {products.length === 0 && <EmptyRow colSpan={5}>{dict.retail.noProducts}</EmptyRow>}
            </TBody>
          </Table>
        </Card>
      </SplitLayout>
    </div>
  )
}
