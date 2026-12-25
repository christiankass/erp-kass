"use client"

import { useState, useMemo } from "react"
import { Search, ShoppingCart, Plus, Minus, Trash2, CreditCard, Banknote, Smartphone, CheckCircle } from "lucide-react"
import toast from "react-hot-toast"

type Product = {
  id: string
  name: string
  price: number
  stock: number
  barcode: string | null
  type: string
  categoryId: string | null
  category: { id: string, name: string } | null
}

type CartItem = Product & { quantity: number }

export type CheckoutItem = { productId: string, quantity: number, unitPrice: number, name: string }
export type CheckoutResult = { success: boolean, message?: string, invoiceId?: string, reference?: string, total?: number, createdAt?: string }

export default function PosInterface({ products, onCheckout }: { products: Product[], onCheckout: (cart: CheckoutItem[], paymentMethod: string) => Promise<CheckoutResult> }) {
  const [search, setSearch] = useState("")
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(false)
  const [successTicket, setSuccessTicket] = useState<{ id: string, ref: string, total: number, date: string, lines: CheckoutItem[] } | null>(null)

  // Filtrer les produits
  const filteredProducts = useMemo(() => {
    if (!search) return products
    const s = search.toLowerCase()
    return products.filter(p => 
      p.name.toLowerCase().includes(s) || 
      (p.barcode && p.barcode.toLowerCase().includes(s))
    )
  }, [products, search])

  // Gérer le panier
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id)
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      }
      return [...prev, { ...product, quantity: 1 }]
    })
  }

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQ = item.quantity + delta
        return newQ > 0 ? { ...item, quantity: newQ } : item
      }
      return item
    }))
  }

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id))
  }

  const totalCart = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  // Encaissement
  const handleCheckout = async (paymentMethod: string) => {
    if (cart.length === 0) return
    setLoading(true)

    const itemsToSave = cart.map(c => ({
      productId: c.id,
      quantity: c.quantity,
      unitPrice: c.price,
      name: c.name
    }))

    try {
      const result = await onCheckout(itemsToSave, paymentMethod)
      if (!result?.success) {
        toast.error(result?.message || "Erreur lors de l'encaissement")
        return
      }
      setCart([])
      
      setSuccessTicket({ 
        id: result.invoiceId ?? "", 
        ref: result.reference ?? "",
        total: result.total ?? 0,
        date: new Date(result.createdAt ?? Date.now()).toLocaleString('fr-FR'),
        lines: itemsToSave
      })
      
      // Auto-hide after 15 seconds instead of 5 so user has time to print
      setTimeout(() => setSuccessTicket(null), 15000)
    } catch (e) {
      toast.error((e as Error).message || "Erreur lors de l'encaissement")
    } finally {
      setLoading(false)
    }
  }

  const printTicket = () => {
    if (!successTicket) return;
    
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (!printWindow) return;

    const html = `
      <html>
        <head>
          <title>Ticket ${successTicket.ref}</title>
          <style>
            body { font-family: monospace; padding: 20px; width: 300px; margin: 0 auto; }
            h2 { text-align: center; margin-bottom: 5px; }
            .header-text { text-align: center; font-size: 12px; margin-bottom: 20px; }
            .line { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 14px; }
            .divider { border-top: 1px dashed #000; margin: 10px 0; }
            .total { font-weight: bold; font-size: 16px; }
            .footer { text-align: center; font-size: 12px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <h2>kassOne ERP</h2>
          <div class="header-text">Pharmacie Centrale<br/>${successTicket.date}<br/>Ticket N° ${successTicket.ref}</div>
          <div class="divider"></div>
          ${successTicket.lines.map(l => `
            <div class="line">
              <span>${l.quantity}x ${l.name}</span>
              <span>${formatCurrency(l.quantity * l.unitPrice)}</span>
            </div>
          `).join('')}
          <div class="divider"></div>
          <div class="line total">
            <span>TOTAL</span>
            <span>${formatCurrency(successTicket.total)}</span>
          </div>
          <div class="footer">Merci de votre visite !<br/>Propulsé par kassOne</div>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount)
  }

  return (
    <div className="pos-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', height: 'calc(100vh - 180px)', gap: '1.5rem', marginTop: '1rem' }}>
      
      {/* Côté Gauche : Catalogue Produits */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflow: 'hidden' }}>
        
        {/* Barre de recherche */}
        <div style={{ position: 'relative' }}>
          <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            className="form-input" 
            placeholder="Rechercher un produit ou scanner un code-barres..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '3rem', height: '50px', fontSize: '1.1rem', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}
            autoFocus
          />
        </div>

        {/* Grille de produits */}
        <div className="pos-products" style={{ flex: 1, overflowY: 'auto', padding: '0.5rem 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', alignContent: 'start' }}>
          {filteredProducts.map(product => (
            <div 
              key={product.id} 
              className="pos-product"
              onClick={() => addToCart(product)}
              style={{ 
                background: 'white', 
                borderRadius: '12px', 
                padding: '1.25rem', 
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                border: '2px solid transparent',
                transition: 'all 0.2s',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '120px'
              }}
              onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary-light)'}
              onMouseOut={(e) => e.currentTarget.style.borderColor = 'transparent'}
              onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.98)'}
              onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem', fontWeight: 600 }}>
                  {product.category?.name || 'Sans catégorie'}
                </div>
                <div style={{ fontWeight: 700, color: 'var(--primary-dark)', fontSize: '1.05rem', lineHeight: 1.2 }}>
                  {product.name}
                </div>
              </div>
              <div className="pos-product-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '1rem' }}>
                {product.type === 'SERVICE' ? (
                  <span style={{ fontSize: '0.85rem', color: '#0ea5e9', fontWeight: 600 }}>
                    Service
                  </span>
                ) : (
                  <span style={{ fontSize: '0.85rem', color: product.stock > 0 ? '#16a34a' : '#ef4444', fontWeight: 600 }}>
                    {product.stock} en stock
                  </span>
                )}
                <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--primary-color)' }}>
                  {formatCurrency(product.price)}
                </span>
              </div>
            </div>
          ))}
          {filteredProducts.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem 0', color: 'var(--text-secondary)' }}>
              Aucun produit ne correspond à &quot;{search}&quot;
            </div>
          )}
        </div>
      </div>

      {/* Côté Droit : Le Panier / Ticket */}
      <div className="pos-cart" style={{ background: 'white', borderRadius: '16px', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)', overflow: 'hidden' }}>
        
        {/* En-tête Panier */}
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)', background: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary-dark)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShoppingCart size={20} />
            Ticket en cours
          </h2>
          {cart.length > 0 && (
            <button onClick={() => setCart([])} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
              Vider
            </button>
          )}
        </div>

        {/* Lignes du panier */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
          {successTicket && (
            <div style={{ background: '#dcfce7', color: '#166534', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle size={32} />
              <div style={{ fontWeight: 700 }}>Vente Encaissée !</div>
              <div style={{ fontSize: '0.85rem' }}>Ticket : {successTicket.ref}</div>
              <button 
                onClick={printTicket}
                style={{ marginTop: '0.5rem', padding: '0.5rem 1rem', background: '#15803d', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' }}
              >
                🖨️ Imprimer le ticket
              </button>
            </div>
          )}

          {cart.length === 0 && !successTicket && (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', opacity: 0.5, gap: '1rem' }}>
              <ShoppingCart size={48} />
              <p>Le panier est vide</p>
            </div>
          )}

          {cart.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: 'var(--primary-dark)' }}>{item.name}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{formatCurrency(item.price)} l&apos;unité</div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', background: '#f1f5f9', borderRadius: '6px', overflow: 'hidden' }}>
                  <button onClick={() => updateQuantity(item.id, -1)} style={{ padding: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}><Minus size={14} /></button>
                  <span style={{ width: '30px', textAlign: 'center', fontWeight: 700, fontSize: '0.9rem' }}>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} style={{ padding: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}><Plus size={14} /></button>
                </div>
                <div style={{ fontWeight: 800, width: '60px', textAlign: 'right' }}>
                  {formatCurrency(item.price * item.quantity)}
                </div>
                <button onClick={() => removeFromCart(item.id)} style={{ padding: '0.5rem', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Zone de Paiement */}
        <div style={{ padding: '1.5rem', background: 'var(--primary-dark)', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
            <span style={{ fontSize: '1.1rem', fontWeight: 600, opacity: 0.8 }}>Total à payer</span>
            <span style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1 }}>{formatCurrency(totalCart)}</span>
          </div>

          <div className="pos-payments" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
            <button 
              onClick={() => handleCheckout('CASH')}
              disabled={cart.length === 0 || loading}
              style={{ padding: '1rem 0.5rem', borderRadius: '8px', border: 'none', background: 'rgba(255,255,255,0.1)', color: 'white', cursor: cart.length === 0 ? 'not-allowed' : 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'background 0.2s', opacity: cart.length === 0 ? 0.5 : 1 }}
              onMouseOver={(e) => !e.currentTarget.disabled && (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
              onMouseOut={(e) => !e.currentTarget.disabled && (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
            >
              <Banknote size={20} />
              <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>ESPÈCES</span>
            </button>
            <button 
              onClick={() => handleCheckout('CARD')}
              disabled={cart.length === 0 || loading}
              style={{ padding: '1rem 0.5rem', borderRadius: '8px', border: 'none', background: 'rgba(255,255,255,0.1)', color: 'white', cursor: cart.length === 0 ? 'not-allowed' : 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'background 0.2s', opacity: cart.length === 0 ? 0.5 : 1 }}
              onMouseOver={(e) => !e.currentTarget.disabled && (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
              onMouseOut={(e) => !e.currentTarget.disabled && (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
            >
              <CreditCard size={20} />
              <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>CARTE</span>
            </button>
            <button 
              onClick={() => handleCheckout('MOBILE_MONEY')}
              disabled={cart.length === 0 || loading}
              style={{ padding: '1rem 0.5rem', borderRadius: '8px', border: 'none', background: 'rgba(255,255,255,0.1)', color: 'white', cursor: cart.length === 0 ? 'not-allowed' : 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', transition: 'background 0.2s', opacity: cart.length === 0 ? 0.5 : 1 }}
              onMouseOver={(e) => !e.currentTarget.disabled && (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
              onMouseOut={(e) => !e.currentTarget.disabled && (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
            >
              <Smartphone size={20} />
              <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>MOBILE</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
