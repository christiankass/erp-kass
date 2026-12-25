"use client"

import { useState, useMemo } from "react"
import { Search, ShoppingCart, Plus, Minus, Trash2, CreditCard, Banknote, Smartphone, CheckCircle } from "lucide-react"
import toast from "react-hot-toast"
import { formatMoney } from "@/lib/invoicing"
import { Button, Input } from "@/components/ui"
import { cn } from "@/lib/cn"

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

/** Identité imprimée en tête du ticket (logo envoyé dans Paramètres, sinon le nom). */
export type TicketCompany = { name: string, address?: string | null, logoUrl?: string | null }

// Le ticket est écrit en HTML dans une fenêtre à part : on échappe tout texte venu des données
const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")

export default function PosInterface({ products, currency, company, onCheckout }: { products: Product[], currency: string, company: TicketCompany, onCheckout: (cart: CheckoutItem[], paymentMethod: string) => Promise<CheckoutResult> }) {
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
        date: (result.createdAt ? new Date(result.createdAt) : new Date()).toLocaleString('fr-FR'),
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

    const logo = company.logoUrl
      ? `<img class="logo" src="${escapeHtml(new URL(company.logoUrl, window.location.origin).href)}" alt="" />`
      : ''
    const html = `
      <html>
        <head>
          <title>Ticket ${escapeHtml(successTicket.ref)}</title>
          <style>
            body { font-family: monospace; padding: 20px; width: 300px; margin: 0 auto; }
            .logo { display: block; max-width: 180px; max-height: 80px; margin: 0 auto 8px; object-fit: contain; }
            h2 { text-align: center; margin: 0 0 5px; }
            .header-text { text-align: center; font-size: 12px; margin-bottom: 20px; white-space: pre-line; }
            .line { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 14px; }
            .divider { border-top: 1px dashed #000; margin: 10px 0; }
            .total { font-weight: bold; font-size: 16px; }
            .footer { text-align: center; font-size: 12px; margin-top: 20px; }
          </style>
        </head>
        <body>
          ${logo}
          <h2>${escapeHtml(company.name)}</h2>
          <div class="header-text">${company.address ? escapeHtml(company.address) + '<br/>' : ''}${escapeHtml(successTicket.date)}<br/>Ticket N° ${escapeHtml(successTicket.ref)}</div>
          <div class="divider"></div>
          ${successTicket.lines.map(l => `
            <div class="line">
              <span>${l.quantity}x ${escapeHtml(l.name)}</span>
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

    // Imprime une fois le logo chargé (ou en erreur), pour qu'il figure sur le ticket
    let printed = false
    const doPrint = () => {
      if (printed) return
      printed = true
      printWindow.print();
      printWindow.close();
    }
    const img = printWindow.document.querySelector('img')
    if (img && !img.complete) {
      img.addEventListener('load', () => setTimeout(doPrint, 100))
      img.addEventListener('error', () => setTimeout(doPrint, 100))
      setTimeout(doPrint, 3000)
    } else {
      setTimeout(doPrint, 250)
    }
  }

  const formatCurrency = (amount: number) => formatMoney(amount, currency)

  const payments = [
    { method: 'CASH', label: 'ESPÈCES', Icon: Banknote },
    { method: 'CARD', label: 'CARTE', Icon: CreditCard },
    { method: 'MOBILE_MONEY', label: 'MOBILE', Icon: Smartphone },
  ]

  return (
    <div className="mt-4 grid grid-cols-1 gap-4 md:h-[calc(100vh-180px)] md:grid-cols-[minmax(0,1fr)_380px] md:gap-6">

      {/* Côté Gauche : Catalogue Produits */}
      <div className="flex min-w-0 flex-col gap-4 md:overflow-hidden">

        {/* Barre de recherche */}
        <div className="relative">
          <Search size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
          <Input
            type="search"
            aria-label="Rechercher un produit"
            placeholder="Rechercher un produit ou scanner un code-barres..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-[50px] rounded-xl pl-12 text-[1.1rem] shadow-[0_4px_6px_-1px_rgb(0_0_0/0.05)]"
            autoFocus
          />
        </div>

        {/* Grille de produits */}
        <div className="grid max-h-[60vh] auto-rows-max grid-cols-[repeat(auto-fill,minmax(140px,1fr))] content-start gap-4 overflow-y-auto py-2 md:max-h-none md:flex-1 md:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]">
          {filteredProducts.map(product => (
            <button
              type="button"
              key={product.id}
              onClick={() => addToCart(product)}
              className="flex cursor-pointer flex-col justify-between rounded-xl border-2 border-transparent bg-surface p-[0.9rem] text-left shadow-[0_1px_3px_rgb(0_0_0/0.1)] transition-all hover:border-primary-light active:scale-[0.98] md:min-h-[120px] md:p-5"
            >
              <div>
                <div className="mb-1 text-xs font-semibold text-muted">
                  {product.category?.name || 'Sans catégorie'}
                </div>
                <div className="text-[1.05rem] leading-tight font-bold text-primary-dark">
                  {product.name}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-end justify-between gap-x-2 gap-y-1 md:mt-4">
                {product.type === 'SERVICE' ? (
                  <span className="text-[0.85rem] font-semibold text-primary">Service</span>
                ) : (
                  <span className={cn("text-[0.85rem] font-semibold", product.stock > 0 ? "text-green-600" : "text-red-500")}>
                    {product.stock} en stock
                  </span>
                )}
                <span className="text-[1.05rem] font-extrabold text-primary md:text-[1.2rem]">
                  {formatCurrency(product.price)}
                </span>
              </div>
            </button>
          ))}
          {filteredProducts.length === 0 && (
            <div className="col-span-full py-16 text-center text-muted">
              Aucun produit ne correspond à &quot;{search}&quot;
            </div>
          )}
        </div>
      </div>

      {/* Côté Droit : Le Panier / Ticket */}
      <div className="flex min-h-[360px] flex-col overflow-hidden rounded-card bg-surface shadow-[0_10px_25px_-5px_rgb(0_0_0/0.1)]">

        {/* En-tête Panier */}
        <div className="flex items-center justify-between border-b border-line bg-slate-50 px-6 py-5">
          <h2 className="flex items-center gap-2 text-[1.2rem] font-extrabold text-primary-dark">
            <ShoppingCart size={20} />
            Ticket en cours
          </h2>
          {cart.length > 0 && (
            <button type="button" onClick={() => setCart([])} className="cursor-pointer text-[0.85rem] font-semibold text-red-500 hover:text-red-600">
              Vider
            </button>
          )}
        </div>

        {/* Lignes du panier */}
        <div className="flex-1 overflow-y-auto p-4">
          {successTicket && (
            <div className="mb-4 flex flex-col items-center gap-2 rounded-lg bg-green-100 p-4 text-center text-green-800">
              <CheckCircle size={32} />
              <div className="font-bold">Vente Encaissée !</div>
              <div className="text-[0.85rem]">Ticket : {successTicket.ref}</div>
              <Button variant="success" size="sm" onClick={printTicket} className="mt-2">
                🖨️ Imprimer le ticket
              </Button>
            </div>
          )}

          {cart.length === 0 && !successTicket && (
            <div className="flex h-full flex-col items-center justify-center gap-4 py-8 text-muted opacity-50">
              <ShoppingCart size={48} />
              <p>Le panier est vide</p>
            </div>
          )}

          {cart.map(item => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 py-3">
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-primary-dark">{item.name}</div>
                <div className="text-[0.85rem] text-muted">{formatCurrency(item.price)} l&apos;unité</div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center overflow-hidden rounded-md bg-slate-100">
                  <button type="button" aria-label="Diminuer" onClick={() => updateQuantity(item.id, -1)} className="flex cursor-pointer items-center p-2 hover:bg-slate-200"><Minus size={14} /></button>
                  <span className="w-[30px] text-center text-[0.9rem] font-bold">{item.quantity}</span>
                  <button type="button" aria-label="Augmenter" onClick={() => updateQuantity(item.id, 1)} className="flex cursor-pointer items-center p-2 hover:bg-slate-200"><Plus size={14} /></button>
                </div>
                <div className="min-w-[60px] text-right font-extrabold whitespace-nowrap">
                  {formatCurrency(item.price * item.quantity)}
                </div>
                <button type="button" aria-label="Retirer" onClick={() => removeFromCart(item.id)} className="flex cursor-pointer items-center p-2 text-red-500 hover:text-red-600">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Zone de Paiement */}
        <div className="bg-primary-dark p-6 text-white">
          <div className="mb-6 flex items-end justify-between gap-3">
            <span className="text-[1.1rem] font-semibold opacity-80">Total à payer</span>
            <span className="text-[2rem] leading-none font-extrabold">{formatCurrency(totalCart)}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {payments.map(({ method, label, Icon }) => (
              <button
                key={method}
                type="button"
                onClick={() => handleCheckout(method)}
                disabled={cart.length === 0 || loading}
                className="flex cursor-pointer flex-col items-center gap-2 rounded-lg bg-white/10 px-2 py-4 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white/10"
              >
                <Icon size={20} />
                <span className="text-xs font-semibold">{label}</span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
