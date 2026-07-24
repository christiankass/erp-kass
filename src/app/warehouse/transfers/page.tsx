import { getProductsForWarehouse, transferStock } from "@/app/warehouse-actions"
import { getLocations } from "@/app/inventory-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function TransfersPage() {
  const products = await getProductsForWarehouse()
  const locations = await getLocations()
  const { dict } = await getDictionary()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.warehouse.transfersTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.warehouse.transfersSubtitle}</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '2rem' }}>{dict.warehouse.newStockMovement}</h2>
        
        <form action={transferStock} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--primary-dark)' }}>{dict.warehouse.step1}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">{dict.warehouse.formProductRequired}</label>
                <select name="productId" className="form-select" required>
                  <option value="">{dict.warehouse.selectProduct}</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} {p.reference ? `(${p.reference})` : ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">{dict.warehouse.formQtyRequired}</label>
                <input type="number" name="quantity" min="1" className="form-input" required defaultValue="1" />
              </div>
            </div>
          </div>

          <div style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--primary-dark)' }}>{dict.warehouse.step2}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'end' }}>
              <div>
                <label className="form-label">{dict.warehouse.formFromLocation}</label>
                <select name="fromLocationId" className="form-select">
                  <option value="">{dict.warehouse.initialEntry}</option>
                  {locations.map(l => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type})</option>
                  ))}
                </select>
                <small style={{ color: 'var(--text-secondary)', display: 'block', marginTop: '0.25rem' }}>{dict.warehouse.leaveEmptyForNewStock}</small>
              </div>
              <div style={{ paddingBottom: '1.5rem', textAlign: 'center', color: '#94a3b8' }}>
                ➔
              </div>
              <div>
                <label className="form-label">{dict.warehouse.formToLocationRequired}</label>
                <select name="toLocationId" className="form-select" required>
                  <option value="">{dict.warehouse.selectLocation}</option>
                  {locations.map(l => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--primary-dark)' }}>{dict.warehouse.step3Lots}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">{dict.warehouse.formBatchNumber}</label>
                <input type="text" name="batchNumber" className="form-input" placeholder={dict.warehouse.phBatchNumber} />
              </div>
              <div>
                <label className="form-label">{dict.warehouse.formExpDate}</label>
                <input type="date" name="expirationDate" className="form-input" />
              </div>
            </div>
          </div>

          <div>
            <label className="form-label">{dict.warehouse.formNotes}</label>
            <input type="text" name="notes" className="form-input" placeholder={dict.warehouse.phNotes} />
          </div>

          <button type="submit" className="btn btn-primary" style={{ padding: '1rem', fontSize: '1.1rem' }}>
            {dict.warehouse.btnSaveMovement}
          </button>
        </form>
      </div>
    </div>
  )
}
