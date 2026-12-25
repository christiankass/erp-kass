import { getStocks, getLocations } from "@/app/inventory-actions"
import { getProductsForWarehouse } from "@/app/warehouse-actions"
import { Badge, ButtonLink, Card, FilterTabs, PageHeader, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { cn } from "@/lib/cn"
import { getDictionary } from "@/lib/i18n/getDictionary"
import ReceiveStockModal from "./ReceiveStockModal"

export default async function StocksPage({ searchParams }: { searchParams: Promise<{ locationId?: string }> }) {
  const resolvedSearchParams = await searchParams;
  const locationId = resolvedSearchParams.locationId;
  const stocks = await getStocks(locationId)
  const locations = await getLocations()
  const products = await getProductsForWarehouse()
  const { dict } = await getDictionary()

  return (
    <div>
      <PageHeader
        title={dict.warehouse.stocksTitle}
        subtitle={dict.warehouse.stocksSubtitle}
        actions={<>
          <ReceiveStockModal products={products} locations={locations} />
          <ButtonLink href="/warehouse/transfers" variant="outline">{dict.warehouse.btnTransfer}</ButtonLink>
        </>}
      />

      <Card className="mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold">{dict.warehouse.filterLocation}</span>
          <FilterTabs
            className="mb-0"
            items={[
              { href: "/warehouse/stocks", label: dict.warehouse.allLocations, active: !locationId },
              ...locations.map(loc => ({ href: `/warehouse/stocks?locationId=${loc.id}`, label: loc.name, active: locationId === loc.id })),
            ]}
          />
        </div>
      </Card>

      <Card>
        <Table>
          <THead>
            <tr>
              <Th>{dict.warehouse.tableProductItem}</Th>
              <Th>{dict.warehouse.tableLocation}</Th>
              <Th>{dict.warehouse.tableBatchNumber}</Th>
              <Th>{dict.warehouse.tableExpDate}</Th>
              <Th className="text-right">{dict.warehouse.tableQtyAvailable}</Th>
            </tr>
          </THead>
          <TBody>
            {stocks.map(stock => {
              const isExpired = stock.expirationDate && new Date(stock.expirationDate) < new Date();
              const isWarning = stock.expirationDate && new Date(stock.expirationDate) < new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000) && !isExpired;

              return (
                <Tr key={stock.id} className={cn(isExpired ? "[&>td]:bg-red-50" : isWarning && "[&>td]:bg-amber-50")}>
                  <Td className="font-semibold">
                    {stock.product.name}
                    {stock.product.reference && <div className="text-[0.8rem] font-normal text-muted">Ref: {stock.product.reference}</div>}
                  </Td>
                  <Td><Badge tone="info">{stock.location.name}</Badge></Td>
                  <Td>
                    {stock.batchNumber ? (
                      <span className="rounded bg-slate-200 px-2 py-0.5 font-mono whitespace-nowrap">{stock.batchNumber}</span>
                    ) : '—'}
                  </Td>
                  <Td>
                    {stock.expirationDate ? (
                      <span className={cn("whitespace-nowrap", isExpired ? "font-bold text-red-700" : isWarning && "font-bold text-amber-600")}>
                        {new Date(stock.expirationDate).toLocaleDateString('fr-FR')}
                        {isExpired && <span className="ml-2 text-[0.8rem]">{dict.warehouse.warnExpired}</span>}
                        {isWarning && <span className="ml-2 text-[0.8rem]">{dict.warehouse.warnSoon}</span>}
                      </span>
                    ) : '—'}
                  </Td>
                  <Td className="text-right">
                    <span className={cn("text-[1.1rem] font-extrabold", stock.quantity === 0 && "text-red-700")}>{stock.quantity}</span>
                  </Td>
                </Tr>
              )
            })}
            {stocks.length === 0 && <EmptyRow colSpan={5}>{dict.warehouse.noStocks}</EmptyRow>}
          </TBody>
        </Table>
      </Card>
    </div>
  )
}
