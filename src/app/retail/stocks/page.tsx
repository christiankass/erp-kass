import { LocationFilter, StockTable } from "@/components/inventory/StockTable"
import { PageHeader } from "@/components/ui"
import { getStocks, getLocations } from "@/app/inventory-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function StocksPage({ searchParams }: { searchParams: Promise<{ locationId?: string }> }) {
  const resolvedSearchParams = await searchParams;
  const locationId = resolvedSearchParams.locationId;
  const stocks = await getStocks(locationId, 'GOODS')
  const allLocations = await getLocations()
  const { dict } = await getDictionary()
  
  // Filtrer pour ne garder que Boutiques et Dépôts
  const locations = allLocations.filter(loc => loc.type === 'STORE' || loc.type === 'DEPOT')

  const visibleStocks = stocks.filter(stock => stock.location.type === 'STORE' || stock.location.type === 'DEPOT')

  return (
    <div>
      <PageHeader title={dict.retail.stocksTitle} subtitle={dict.retail.stocksSubtitle} />

      <LocationFilter
        label={dict.retail.filterByLocation}
        allLabel={dict.retail.allLocations}
        basePath="/retail/stocks"
        locations={locations}
        current={locationId}
      />

      <StockTable
        stocks={visibleStocks}
        labels={{
          product: dict.retail.tableProduct,
          location: dict.retail.tableLocation,
          batch: dict.retail.tableBatchNumber,
          expiration: dict.retail.tableExpDate,
          quantity: dict.retail.tableQtyAvailable,
          expired: dict.retail.expiredWarn,
          soon: dict.retail.soonWarn,
          empty: dict.retail.noStocks,
        }}
      />
    </div>
  )
}
