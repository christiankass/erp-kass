import { getLocations, createLocation, deleteLocation } from "@/app/inventory-actions"

export default async function LocationsPage() {
  const locations = await getLocations()

  const typeLabels: Record<string, string> = {
    'WAREHOUSE': 'Entrepôt',
    'DEPOT': 'Dépôt',
    'STORE': 'Boutique',
    'PHARMACY': 'Pharmacie'
  }

  const typeColors: Record<string, string> = {
    'WAREHOUSE': 'badge-primary',
    'DEPOT': 'badge-warning',
    'STORE': 'badge-success',
    'PHARMACY': 'badge-info'
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Lieux de Stockage</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Gérez vos entrepôts, boutiques et pharmacies</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start' }}>
        
        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Emplacements enregistrés</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Nom du lieu</th>
                  <th>Type</th>
                  <th>Adresse</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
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
                          Supprimer
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
                {locations.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Aucun lieu de stockage configuré.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>Ajouter un lieu</h2>
          <form action={createLocation} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">Nom du lieu</label>
              <input type="text" name="name" className="form-input" placeholder="ex: Entrepôt Principal" required />
            </div>
            <div>
              <label className="form-label">Type d&apos;emplacement</label>
              <select name="type" className="form-select" required>
                <option value="WAREHOUSE">Entrepôt</option>
                <option value="DEPOT">Dépôt (Stockage intermédiaire)</option>
                <option value="STORE">Boutique</option>
                <option value="PHARMACY">Pharmacie</option>
              </select>
            </div>
            <div>
              <label className="form-label">Adresse (Optionnel)</label>
              <input type="text" name="address" className="form-input" placeholder="Adresse complète..." />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              Enregistrer l&apos;emplacement
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
