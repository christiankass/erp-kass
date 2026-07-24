import { getRetailProducts, createRetailProduct } from "@/app/retail-actions"
import { getDictionary } from "@/lib/i18n/getDictionary"

export default async function ProductsPage() {
  const products = await getRetailProducts()
  const { dict } = await getDictionary()

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{dict.retail.catalogTitle}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{dict.retail.catalogSubtitle}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem' }}>
        
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{dict.retail.itemsList}</h2>
          <div className="erp-table-container">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>{dict.retail.tableRef}</th>
                  <th>{dict.retail.tableName}</th>
                  <th>{dict.retail.tableType}</th>
                  <th>{dict.retail.tablePrice}</th>
                  <th>{dict.retail.tableStock}</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id}>
                    <td><span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{product.reference || '-'}</span></td>
                    <td style={{ fontWeight: 500 }}>{product.name}</td>
                    <td>
                      <span className={`badge ${product.type === 'SERVICE' ? 'badge-info' : 'badge-neutral'}`}>
                        {product.type === 'SERVICE' ? dict.retail.typeService : dict.retail.typeArticle}
                      </span>
                    </td>
                    <td>{product.price.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</td>
                    <td>
                      {product.type === 'SERVICE' ? (
                        <span style={{ color: 'var(--text-secondary)' }}>—</span>
                      ) : (
                        <span style={{ color: product.stock <= product.minStock ? '#ef4444' : 'inherit', fontWeight: product.stock <= product.minStock ? 600 : 400 }}>
                          {product.stock}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr><td colSpan={5} style={{textAlign: 'center'}}>{dict.retail.noProducts}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{dict.retail.addItem}</h2>
          <form action={createRetailProduct}>
            <div className="form-group">
              <label className="form-label">{dict.retail.formName}</label>
              <input type="text" name="name" className="form-input" required />
            </div>
            <div className="form-group">
              <label className="form-label">{dict.retail.formRef}</label>
              <input type="text" name="reference" className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">{dict.retail.formType}</label>
              <select name="type" className="form-select">
                <option value="GOODS">{dict.retail.formMaterial}</option>
                <option value="SERVICE">{dict.retail.typeService}</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">{dict.retail.formPrice}</label>
              <input type="number" step="0.01" name="price" className="form-input" required />
            </div>
            <div className="form-group">
              <label className="form-label">{dict.retail.formMinStock}</label>
              <input type="number" name="minStock" className="form-input" defaultValue="0" />
            </div>
            
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>{dict.retail.btnAdd}</button>
          </form>
        </div>

      </div>
    </div>
  )
}
