import { useMemo, useState } from 'react'
import { Plus, Minus, Trash2, ShoppingBag, Receipt } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import EmptyState from '../components/EmptyState'
import { formatCurrency, formatDateTime } from '../utils/formatters'

const paymentMethods = ['Cash', 'UPI', 'Card', 'Other']

export default function Sales() {
  const { products, sales, addSale, deleteSale } = useStore()
  const [tab, setTab] = useState('pos')
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState([])
  const [discount, setDiscount] = useState('0')
  const [tax, setTax] = useState('0')
  const [customerName, setCustomerName] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('Cash')

  const availableProducts = useMemo(() => {
    return products.filter(
      (p) =>
        p.stock > 0 &&
        (p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.sku.toLowerCase().includes(search.toLowerCase())),
    )
  }, [products, search])

  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0)
  const discountAmount = Number(discount) || 0
  const taxAmount = Number(tax) || 0
  const total = Math.max(0, subtotal - discountAmount + taxAmount)

  function addToCart(product) {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id)
      if (existing) {
        if (existing.quantity >= product.stock) return prev
        return prev.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * item.unitPrice,
              }
            : item,
        )
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          unitPrice: product.price,
          quantity: 1,
          subtotal: product.price,
          maxStock: product.stock,
        },
      ]
    })
  }

  function updateQuantity(productId, delta) {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item
          const quantity = item.quantity + delta
          if (quantity <= 0) return null
          if (quantity > item.maxStock) return item
          return { ...item, quantity, subtotal: quantity * item.unitPrice }
        })
        .filter(Boolean),
    )
  }

  function removeFromCart(productId) {
    setCart((prev) => prev.filter((item) => item.productId !== productId))
  }

  function completeSale(e) {
    e.preventDefault()
    if (cart.length === 0) return

    addSale({
      items: cart.map(({ productId, name, quantity, unitPrice, subtotal }) => ({
        productId,
        name,
        quantity,
        unitPrice,
        subtotal,
      })),
      subtotal,
      discount: discountAmount,
      tax: taxAmount,
      total,
      paymentMethod,
      customerName: customerName.trim(),
    })

    setCart([])
    setDiscount('0')
    setTax('0')
    setCustomerName('')
    setPaymentMethod('Cash')
    setTab('history')
  }

  return (
    <div className="page">
      <div className="tabs">
        <button
          type="button"
          className={`tab${tab === 'pos' ? ' tab--active' : ''}`}
          onClick={() => setTab('pos')}
        >
          <ShoppingBag size={16} /> Point of Sale
        </button>
        <button
          type="button"
          className={`tab${tab === 'history' ? ' tab--active' : ''}`}
          onClick={() => setTab('history')}
        >
          <Receipt size={16} /> Sales History
        </button>
      </div>

      {tab === 'pos' ? (
        products.length === 0 ? (
          <EmptyState
            title="No products available"
            description="Add products to inventory before recording sales."
          />
        ) : (
          <div className="pos-layout">
            <section className="panel">
              <div className="panel__header">
                <h2>Products</h2>
              </div>
              <input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input"
              />
              <div className="product-picker">
                {availableProducts.length === 0 ? (
                  <p className="muted">No matching products in stock.</p>
                ) : (
                  availableProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      className="product-card"
                      onClick={() => addToCart(product)}
                    >
                      <div>
                        <strong>{product.name}</strong>
                        <span>{product.sku}</span>
                      </div>
                      <div className="product-card__meta">
                        <span>{formatCurrency(product.price)}</span>
                        <span>{product.stock} in stock</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </section>

            <section className="panel pos-cart">
              <div className="panel__header">
                <h2>Current Sale</h2>
              </div>

              {cart.length === 0 ? (
                <p className="muted">Add products to the cart to start a sale.</p>
              ) : (
                <div className="cart-list">
                  {cart.map((item) => (
                    <div key={item.productId} className="cart-item">
                      <div>
                        <strong>{item.name}</strong>
                        <span>{formatCurrency(item.unitPrice)} each</span>
                      </div>
                      <div className="cart-item__controls">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => updateQuantity(item.productId, -1)}
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => updateQuantity(item.productId, 1)}
                        >
                          <Plus size={14} />
                        </button>
                        <strong>{formatCurrency(item.subtotal)}</strong>
                        <button
                          type="button"
                          className="icon-btn icon-btn--danger"
                          onClick={() => removeFromCart(item.productId)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <form className="checkout-form" onSubmit={completeSale}>
                <label>
                  Customer name (optional)
                  <input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="input"
                  />
                </label>
                <label>
                  Payment method
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="input"
                  >
                    {paymentMethods.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="checkout-form__row">
                  <label>
                    Discount
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={discount}
                      onChange={(e) => setDiscount(e.target.value)}
                      className="input"
                    />
                  </label>
                  <label>
                    Tax
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={tax}
                      onChange={(e) => setTax(e.target.value)}
                      className="input"
                    />
                  </label>
                </div>

                <div className="checkout-summary">
                  <div>
                    <span>Subtotal</span>
                    <strong>{formatCurrency(subtotal)}</strong>
                  </div>
                  <div>
                    <span>Discount</span>
                    <strong>-{formatCurrency(discountAmount)}</strong>
                  </div>
                  <div>
                    <span>Tax</span>
                    <strong>{formatCurrency(taxAmount)}</strong>
                  </div>
                  <div className="checkout-summary__total">
                    <span>Total</span>
                    <strong>{formatCurrency(total)}</strong>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn--primary btn--block"
                  disabled={cart.length === 0}
                >
                  Complete Sale
                </button>
              </form>
            </section>
          </div>
        )
      ) : sales.length === 0 ? (
        <EmptyState
          title="No sales yet"
          description="Completed sales will appear here with full details."
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Payment</th>
                <th>Total</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale.id}>
                  <td>{formatDateTime(sale.createdAt)}</td>
                  <td>{sale.customerName || 'Walk-in'}</td>
                  <td>
                    <div className="sale-items">
                      {sale.items.map((item) => (
                        <span key={`${sale.id}-${item.productId}`}>
                          {item.name} × {item.quantity}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>{sale.paymentMethod}</td>
                  <td>{formatCurrency(sale.total)}</td>
                  <td>
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      title="Delete sale"
                      onClick={() => {
                        if (window.confirm('Delete this sale? Stock will be restored.')) {
                          deleteSale(sale.id)
                        }
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
