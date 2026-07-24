import { getAssets, createAsset, deleteAsset } from "@/app/ops-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function AssetsPage() {
  const assets = await getAssets()
  const totalValue = assets.reduce((sum, a) => sum + (a.value ?? 0), 0)
  const { dict } = await getDictionary()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.ops.assetsTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.ops.assetsSubtitle}</p>
        </div>
        <div className="card" style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>{dict.ops.totalValue}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-dark)' }}>
            {totalValue.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem', alignItems: 'start' }}>

        <div className="card">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>{dict.ops.inventoryCount} ({assets.length})</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>{dict.ops.tableEquipment}</th>
                  <th>{dict.ops.tableCategory}</th>
                  <th>{dict.ops.tableValue}</th>
                  <th>{dict.ops.tableAction}</th>
                </tr>
              </thead>
              <tbody>
                {assets.map(asset => (
                  <tr key={asset.id}>
                    <td style={{ fontWeight: 600 }}>{asset.name}</td>
                    <td>
                      <span className="badge badge-info">{asset.category || dict.ops.uncategorized}</span>
                    </td>
                    <td style={{ fontWeight: 500 }}>
                      {(asset.value ?? 0).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                    </td>
                    <td>
                      <form action={async () => { "use server"; await deleteAsset(asset.id) }}>
                        <button type="submit" style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>
                          {dict.ops.btnRemove}
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
                {assets.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>{dict.ops.noAssets}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem' }}>{dict.ops.addAsset}</h2>
          <form action={createAsset} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">{dict.ops.formNameModelRequired}</label>
              <input type="text" name="name" className="form-input" placeholder={dict.ops.phNameModel} required />
            </div>
            <div>
              <label className="form-label">{dict.ops.formCategory}</label>
              <input type="text" name="category" className="form-input" placeholder={dict.ops.phCategory} />
            </div>
            <div>
              <label className="form-label">{dict.ops.formPurchaseValueRequired}</label>
              <input type="number" step="0.01" min="0" name="value" className="form-input" placeholder={dict.ops.phPurchaseValue} required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
              {dict.ops.btnSaveAsset}
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
