import { getMedications, createMedication } from "@/app/pharmacy-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function ProductsPage() {
  const products = await getMedications()
  const { dict } = await getDictionary()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.pharmacy.catalogTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.pharmacy.catalogSubtitle}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem' }}>
        
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{dict.pharmacy.medicationsList}</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>{dict.pharmacy.tableName}</th>
                  <th>{dict.pharmacy.tableGenericName}</th>
                  <th>{dict.pharmacy.tableFormDosage}</th>
                  <th>{dict.pharmacy.tableFamily}</th>
                  <th>{dict.pharmacy.tablePrice}</th>
                  <th>{dict.pharmacy.tableGlobalStock}</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => {
                  const totalStock = product.stocks ? product.stocks.reduce((acc: number, s: { quantity: number }) => acc + s.quantity, 0) : 0;
                  const isLowStock = totalStock <= product.minStock;

                  return (
                    <tr key={product.id}>
                      <td style={{ fontWeight: 600 }}>{product.name}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{product.genericName || '-'}</td>
                      <td>{product.form || ''} {product.dosage || ''}</td>
                      <td><span className="badge badge-neutral">{product.therapeuticFamily || dict.pharmacy.familyOther}</span></td>
                      <td>{product.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</td>
                      <td>
                        <span style={{ 
                          color: isLowStock ? '#ef4444' : '#16a34a', 
                          fontWeight: 600,
                          backgroundColor: isLowStock ? '#fef2f2' : '#f0fdf4',
                          padding: '2px 8px',
                          borderRadius: '12px'
                        }}>
                          {totalStock} {isLowStock && '⚠️'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
                {products.length === 0 && (
                  <tr><td colSpan={6} style={{textAlign: 'center', padding: '2rem'}}>{dict.pharmacy.noMedications}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{dict.pharmacy.newMedication}</h2>
          <form action={createMedication}>
            <div className="form-group">
              <label className="form-label">{dict.pharmacy.formTradeName}</label>
              <input type="text" name="name" className="form-input" placeholder={dict.pharmacy.phTradeName} required />
            </div>
            
            <div className="form-group">
              <label className="form-label">{dict.pharmacy.formGenericName}</label>
              <input type="text" name="genericName" className="form-input" placeholder={dict.pharmacy.phGenericName} />
            </div>
            <div className="form-group">
              <label className="form-label">{dict.pharmacy.formFamily}</label>
              <input type="text" name="therapeuticFamily" className="form-input" placeholder={dict.pharmacy.phFamily} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">{dict.pharmacy.formForm}</label>
                <select name="form" className="form-select">
                  <option value="">{dict.pharmacy.select}</option>
                  <option value="Comprimé">{dict.pharmacy.formPill}</option>
                  <option value="Gélule">{dict.pharmacy.formCapsule}</option>
                  <option value="Sirop">{dict.pharmacy.formSyrup}</option>
                  <option value="Injectable">{dict.pharmacy.formInjectable}</option>
                  <option value="Pommade">{dict.pharmacy.formOintment}</option>
                  <option value="Sachet">{dict.pharmacy.formSachet}</option>
                  <option value="Suppositoire">{dict.pharmacy.formSuppository}</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">{dict.pharmacy.formDosage}</label>
                <input type="text" name="dosage" className="form-input" placeholder={dict.pharmacy.phDosage} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">{dict.pharmacy.formManufacturer}</label>
              <input type="text" name="manufacturer" className="form-input" placeholder={dict.pharmacy.phManufacturer} />
            </div>
            <div className="form-group">
              <label className="form-label">{dict.pharmacy.formPrice}</label>
              <input type="number" step="0.01" name="price" className="form-input" required />
            </div>
            <div className="form-group">
              <label className="form-label">{dict.pharmacy.formMinStockAlert}</label>
              <input type="number" name="minStock" className="form-input" defaultValue="10" />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>{dict.pharmacy.btnAddMedication}</button>
          </form>
        </div>

      </div>
    </div>
  )
}
