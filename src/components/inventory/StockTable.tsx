import { Badge, Card, FilterTabs, Table, THead, TBody, Tr, Th, Td, EmptyRow } from "@/components/ui"
import { cn } from "@/lib/cn"

type StockRow = {
  id: string
  quantity: number
  batchNumber: string | null
  expirationDate: Date | string | null
  product: { name: string; reference: string | null }
  location: { name: string }
}

export type StockTableLabels = {
  product: string
  location: string
  batch: string
  expiration: string
  quantity: string
  expired: string
  soon: string
  empty: string
}

const DAY = 24 * 60 * 60 * 1000

/** Périmé, ou péremption dans moins de 30 jours. */
function expiryStatus(date: Date | string | null) {
  if (!date) return { isExpired: false, isWarning: false }
  const exp = new Date(date).getTime()
  const now = Date.now()
  const isExpired = exp < now
  return { isExpired, isWarning: !isExpired && exp < now + 30 * DAY }
}

/** Tableau des stocks par lot : lignes rouges si périmé, orange si péremption sous 30 jours. */
export function StockTable({ stocks, labels }: { stocks: StockRow[]; labels: StockTableLabels }) {
  return (
    <Card>
      <Table>
        <THead>
          <tr>
            <Th>{labels.product}</Th>
            <Th>{labels.location}</Th>
            <Th>{labels.batch}</Th>
            <Th>{labels.expiration}</Th>
            <Th className="text-right">{labels.quantity}</Th>
          </tr>
        </THead>
        <TBody>
          {stocks.map(stock => {
            const { isExpired, isWarning } = expiryStatus(stock.expirationDate)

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
                      {isExpired && <span className="ml-2 text-[0.8rem]">{labels.expired}</span>}
                      {isWarning && <span className="ml-2 text-[0.8rem]">{labels.soon}</span>}
                    </span>
                  ) : '—'}
                </Td>
                <Td className="text-right">
                  <span className={cn("text-[1.1rem] font-semibold tracking-tight", stock.quantity === 0 && "text-red-700")}>{stock.quantity}</span>
                </Td>
              </Tr>
            )
          })}
          {stocks.length === 0 && <EmptyRow colSpan={5}>{labels.empty}</EmptyRow>}
        </TBody>
      </Table>
    </Card>
  )
}

/** Filtre des stocks par emplacement (lien « tous » + un lien par emplacement). */
export function LocationFilter({
  label,
  allLabel,
  basePath,
  locations,
  current,
}: {
  label: string
  allLabel: string
  basePath: string
  locations: { id: string; name: string }[]
  current?: string
}) {
  return (
    <Card className="mb-8">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-semibold">{label}</span>
        <FilterTabs
          className="mb-0"
          items={[
            { href: basePath, label: allLabel, active: !current },
            ...locations.map(loc => ({ href: `${basePath}?locationId=${loc.id}`, label: loc.name, active: current === loc.id })),
          ]}
        />
      </div>
    </Card>
  )
}
