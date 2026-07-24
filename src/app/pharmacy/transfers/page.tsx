import { getMedications } from "@/app/pharmacy-actions"
import { getLocations, transferStock } from "@/app/inventory-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function TransfersPage() {
  const products = await getMedications()
  const locations = await getLocations()
  const { dict } = await getDictionary()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.pharmacy.transfersTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.pharmacy.transfersSubtitle}</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '2rem' }}>{dict.pharmacy.newStockMovement}</h2>
        
        <form action={transferStock} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--primary-dark)' }}>{dict.pharmacy.step1}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">{dict.pharmacy.formProductRequired}</label>
                <select name="productId" className="form-select" required>
                  <option value="">{dict.pharmacy.selectProduct}</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} {p.reference ? `(${p.reference})` : ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">{dict.pharmacy.formQtyRequired}</label>
                <input type="number" name="quantity" min="1" className="form-input" required defaultValue="1" />
              </div>
            </div>
          </div>

          <div style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--primary-dark)' }}>{dict.pharmacy.step2}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'end' }}>
              <div>
                <label className="form-label">{dict.pharmacy.formFromLocation}</label>
                <select name="fromLocationId" className="form-select">
                  <option value="">{dict.pharmacy.initialEntry}</option>
                  {locations.map(l => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type})</option>
                  ))}
                </select>
                <small style={{ color: 'var(--text-secondary)', display: 'block', marginTop: '0.25rem' }}>{dict.pharmacy.leaveEmptyForNewStock}</small>
              </div>
              <div style={{ paddingBottom: '1.5rem', textAlign: 'center', color: '#94a3b8' }}>
                ➔
              </div>
              <div>
                <label className="form-label">{dict.pharmacy.formToLocationRequired}</label>
                <select name="toLocationId" className="form-select" required>
                  <option value="">{dict.pharmacy.selectLocation}</option>
                  {locations.map(l => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div style={{ padding: '1.5rem', background: '#f0f9ff', borderRadius: '8px', border: '1px solid #bae6fd' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: '#0369a1' }}>{dict.pharmacy.step3}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">{dict.pharmacy.formBatchNumberRequired}</label>
                <input type="text" name="batchNumber" className="form-input" placeholder={dict.pharmacy.phBatchNumber} required />
              </div>
              <div>
                <label className="form-label">{dict.pharmacy.formExpDateRequired}</label>
                <input type="date" name="expirationDate" className="form-input" required />
              </div>
            </div>
          </div>

          <div>
            <label className="form-label">{dict.pharmacy.formNotes}</label>
            <input type="text" name="notes" className="form-input" placeholder={dict.pharmacy.phNotes} />
          </div>

          <button type="submit" className="btn btn-primary" style={{ padding: '1rem', fontSize: '1.1rem' }}>
            {dict.pharmacy.btnSaveMovement}
          </button>
        </form>
      </div>
    </div>
  )
}
