import { LocationFilter, StockTable } from "@/components/inventory/StockTable"
import { ButtonLink, PageHeader } from "@/components/ui"
import { getStocks, getLocations } from "@/app/inventory-actions"
import { getProductsForWarehouse } from "@/app/warehouse-actions"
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
      <PageHeader title={dict.warehouse.stocksTitle} subtitle={dict.warehouse.stocksSubtitle}
        actions={<>
          <ReceiveStockModal products={products} locations={locations} />
          <ButtonLink href="/warehouse/transfers" variant="outline">{dict.warehouse.btnTransfer}</ButtonLink>
        </>} />

      <LocationFilter
        label={dict.warehouse.filterLocation}
        allLabel={dict.warehouse.allLocations}
        basePath="/warehouse/stocks"
        locations={locations}
        current={locationId}
      />

      <StockTable
        stocks={stocks}
        labels={{
          product: dict.warehouse.tableProductItem,
          location: dict.warehouse.tableLocation,
          batch: dict.warehouse.tableBatchNumber,
          expiration: dict.warehouse.tableExpDate,
          quantity: dict.warehouse.tableQtyAvailable,
          expired: dict.warehouse.warnExpired,
          soon: dict.warehouse.warnSoon,
          empty: dict.warehouse.noStocks,
        }}
      />
    </div>
  )
}
