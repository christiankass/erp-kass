import { getStocks, getLocations } from "@/app/inventory-actions"
import { getProductsForWarehouse } from "@/app/warehouse-actions"
import Link from "next/link"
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
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.warehouse.stocksTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.warehouse.stocksSubtitle}</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
           <ReceiveStockModal products={products} locations={locations} />
           <Link href="/warehouse/transfers" className="btn btn-secondary">
             {dict.warehouse.btnTransfer}
           </Link>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span style={{ fontWeight: 600 }}>{dict.warehouse.filterLocation}</span>
          <Link href="/warehouse/stocks" className={`btn ${!locationId ? 'btn-primary' : ''}`} style={{ padding: '0.5rem 1rem' }}>
            {dict.warehouse.allLocations}
          </Link>
          {locations.map(loc => (
            <Link 
              key={loc.id} 
              href={`/warehouse/stocks?locationId=${loc.id}`} 
              className={`btn ${locationId === loc.id ? 'btn-primary' : ''}`}
              style={{ padding: '0.5rem 1rem', background: locationId === loc.id ? '' : '#f1f5f9', color: locationId === loc.id ? '' : '#475569', border: 'none' }}
            >
              {loc.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="erp-table-container">
          <table className="erp-table">
            <thead>
              <tr>
                <th>{dict.warehouse.tableProductItem}</th>
                <th>{dict.warehouse.tableLocation}</th>
                <th>{dict.warehouse.tableBatchNumber}</th>
                <th>{dict.warehouse.tableExpDate}</th>
                <th style={{ textAlign: 'right' }}>{dict.warehouse.tableQtyAvailable}</th>
              </tr>
            </thead>
            <tbody>
              {stocks.map(stock => {
                const isExpired = stock.expirationDate && new Date(stock.expirationDate) < new Date();
                const isWarning = stock.expirationDate && new Date(stock.expirationDate) < new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000) && !isExpired;
                
                return (
                  <tr key={stock.id} style={{ backgroundColor: isExpired ? '#fef2f2' : isWarning ? '#fffbeb' : 'transparent' }}>
                    <td style={{ fontWeight: 600 }}>
                      {stock.product.name}
                      {stock.product.reference && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Ref: {stock.product.reference}</div>}
                    </td>
                    <td>
                      <span className="badge badge-info">{stock.location.name}</span>
                    </td>
                    <td>
                      {stock.batchNumber ? (
                        <span style={{ fontFamily: 'monospace', background: '#e2e8f0', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                          {stock.batchNumber}
                        </span>
                      ) : '—'}
                    </td>
                    <td>
                      {stock.expirationDate ? (
                        <span style={{ color: isExpired ? '#b91c1c' : isWarning ? '#d97706' : 'inherit', fontWeight: (isExpired || isWarning) ? 700 : 400 }}>
                          {new Date(stock.expirationDate).toLocaleDateString('fr-FR')}
                          {isExpired && <span style={{ marginLeft: '0.5rem', fontSize: '0.8rem' }}>{dict.warehouse.warnExpired}</span>}
                          {isWarning && <span style={{ marginLeft: '0.5rem', fontSize: '0.8rem' }}>{dict.warehouse.warnSoon}</span>}
                        </span>
                      ) : '—'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '1.1rem', fontWeight: 800, color: stock.quantity === 0 ? '#b91c1c' : 'inherit' }}>
                        {stock.quantity}
                      </span>
                    </td>
                  </tr>
                )
              })}
              {stocks.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>{dict.warehouse.noStocks}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
