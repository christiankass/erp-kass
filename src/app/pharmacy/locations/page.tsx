import { getLocations, createLocation, deleteLocation } from "@/app/inventory-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function PharmacyLocationsPage() {
  const allLocations = await getLocations()
  // Ne garder que les Pharmacies et les Dépôts
  const locations = allLocations.filter(loc => loc.type === 'PHARMACY' || loc.type === 'DEPOT')
  const { dict } = await getDictionary()

  const typeLabels: Record<string, string> = {
    'DEPOT': dict.pharmacy.typeDepot,
    'PHARMACY': dict.pharmacy.typePharmacy
  }

  const typeColors: Record<string, string> = {
    'DEPOT': 'badge-warning',
    'PHARMACY': 'badge-info'
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.pharmacy.locationsTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.pharmacy.locationsSubtitle}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start' }}>
        
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>{dict.pharmacy.savedLocations}</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>{dict.pharmacy.tableLocationName}</th>
                  <th>{dict.pharmacy.tableType}</th>
                  <th>{dict.pharmacy.tableAddress}</th>
                  <th style={{ textAlign: 'right' }}>{dict.pharmacy.tableAction}</th>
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
                          {dict.pharmacy.btnDelete}
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
                {locations.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>{dict.pharmacy.noLocations}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>{dict.pharmacy.addLocation}</h2>
          <form action={createLocation} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">{dict.pharmacy.formLocationName}</label>
              <input type="text" name="name" className="form-input" placeholder={dict.pharmacy.phLocationName} required />
            </div>
            <div>
              <label className="form-label">{dict.pharmacy.formLocationType}</label>
              <select name="type" className="form-select" required>
                <option value="PHARMACY">{dict.pharmacy.typePharmacySelect}</option>
                <option value="DEPOT">{dict.pharmacy.typeDepotSelect}</option>
              </select>
            </div>
            <div>
              <label className="form-label">{dict.pharmacy.formAddress}</label>
              <input type="text" name="address" className="form-input" placeholder={dict.pharmacy.phAddress} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              {dict.pharmacy.btnSaveLocation}
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
