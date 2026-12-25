import { LocationFilter, StockTable } from "@/components/inventory/StockTable"
import { ButtonLink, PageHeader } from "@/components/ui"
import { getStocks, getLocations } from "@/app/inventory-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function StocksPage({ searchParams }: { searchParams: Promise<{ locationId?: string }> }) {
  const resolvedSearchParams = await searchParams;
  const locationId = resolvedSearchParams.locationId;
  const stocks = await getStocks(locationId, 'MEDICINE')
  const locations = await getLocations()
  const { dict } = await getDictionary()

  return (
    <div>
      <PageHeader title={dict.pharmacy.stocksTitle} subtitle={dict.pharmacy.stocksSubtitle}
        actions={<ButtonLink href="/pharmacy/transfers">{dict.pharmacy.btnTransfer}</ButtonLink>} />

      <LocationFilter
        label={dict.pharmacy.filterLocation}
        allLabel={dict.pharmacy.allLocations}
        basePath="/pharmacy/stocks"
        locations={locations}
        current={locationId}
      />

      <StockTable
        stocks={stocks}
        labels={{
          product: dict.pharmacy.tableProduct,
          location: dict.pharmacy.tableLocation,
          batch: dict.pharmacy.tableBatchNumber,
          expiration: dict.pharmacy.tableExpDate,
          quantity: dict.pharmacy.tableQtyAvailable,
          expired: dict.pharmacy.warnExpired,
          soon: dict.pharmacy.warnSoon,
          empty: dict.pharmacy.noStocks,
        }}
      />
    </div>
  )
}
