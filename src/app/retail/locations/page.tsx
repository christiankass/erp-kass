import { getLocations, createLocation, deleteLocation } from "@/app/inventory-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function RetailLocationsPage() {
  const allLocations = await getLocations()
  // Ne garder que les Boutiques et les Dépôts
  const locations = allLocations.filter(loc => loc.type === 'STORE' || loc.type === 'DEPOT')
  const { dict } = await getDictionary()

  const typeLabels: Record<string, string> = {
    'DEPOT': dict.retail.typeDepot,
    'STORE': dict.retail.typeStore
  }

  const typeColors: Record<string, string> = {
    'DEPOT': 'badge-warning',
    'STORE': 'badge-success'
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.retail.locationsTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.retail.locationsSubtitle}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start' }}>
        
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>{dict.retail.savedLocations}</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>{dict.retail.tableLocationName}</th>
                  <th>{dict.retail.tableType}</th>
                  <th>{dict.retail.tableAddress}</th>
                  <th style={{ textAlign: 'right' }}>{dict.retail.tableAction}</th>
                </tr>
              </thead>
              <tbody>
                {locations.map(loc => (
                  <tr key={loc.id}>
                    <td style={{ fontWeight: 600 }}>{loc.name}</td>
                    <td>
                      <span className={`badge ${typeColors[loc.type] || 'badge-primary'}`}>
                        {typeLabels[loc.type] || loc.type}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{loc.address || '—'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <form action={async () => { "use server"; await deleteLocation(loc.id) }}>
                        <button type="submit" style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>
                          {dict.retail.btnDelete}
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
                {locations.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>{dict.retail.noLocations}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>{dict.retail.addLocation}</h2>
          <form action={createLocation} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">{dict.retail.formLocationName}</label>
              <input type="text" name="name" className="form-input" placeholder={dict.retail.phLocationName} required />
            </div>
            <div>
              <label className="form-label">{dict.retail.formLocationType}</label>
              <select name="type" className="form-select" required>
                <option value="STORE">{dict.retail.typeStoreSelect}</option>
                <option value="DEPOT">{dict.retail.typeDepotSelect}</option>
              </select>
            </div>
            <div>
              <label className="form-label">{dict.retail.formAddress}</label>
              <input type="text" name="address" className="form-input" placeholder={dict.retail.phAddress} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              {dict.retail.btnSaveLocation}
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
