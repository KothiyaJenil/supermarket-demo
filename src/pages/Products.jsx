import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, PackagePlus } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import Modal from '../components/Modal'
import EmptyState from '../components/EmptyState'
import { formatCurrency } from '../utils/formatters'

const emptyProduct = {
  name: '',
  sku: '',
  category: 'Groceries',
  price: '',
  cost: '',
  stock: '',
  reorderLevel: '10',
  supplier: '',
  unit: 'pcs',
}

export default function Products() {
  const { products, categories, addProduct, updateProduct, deleteProduct, adjustStock } =
    useStore()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [stockModal, setStockModal] = useState(null)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyProduct)
  const [stockDelta, setStockDelta] = useState('')

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase())
      const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter
      return matchesSearch && matchesCategory
    })
  }, [products, search, categoryFilter])

  function openCreate() {
    setEditing(null)
    setForm(emptyProduct)
    setModalOpen(true)
  }

  function openEdit(product) {
    setEditing(product)
    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: String(product.price),
      cost: String(product.cost),
      stock: String(product.stock),
      reorderLevel: String(product.reorderLevel),
      supplier: product.supplier,
      unit: product.unit,
    })
    setModalOpen(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      price: Number(form.price),
      cost: Number(form.cost),
      stock: Number(form.stock),
      reorderLevel: Number(form.reorderLevel),
      supplier: form.supplier.trim(),
      unit: form.unit,
    }

    if (editing) {
      updateProduct({ ...editing, ...payload })
    } else {
      addProduct(payload)
    }
    setModalOpen(false)
  }

  function handleStockAdjust(e) {
    e.preventDefault()
    const delta = Number(stockDelta)
    if (!stockModal || Number.isNaN(delta) || delta === 0) return
    adjustStock(stockModal.id, delta)
    setStockModal(null)
    setStockDelta('')
  }

  return (
    <div className="page">
      <div className="page-toolbar">
        <div className="toolbar-filters">
          <input
            type="search"
            placeholder="Search by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input"
          >
            <option value="all">All categories</option>
            {categories.product.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No products found"
          description="Add your first product to start tracking inventory."
          action={
            <button type="button" className="btn btn--primary" onClick={openCreate}>
              <Plus size={16} /> Add Product
            </button>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Cost</th>
                <th>Stock</th>
                <th>Reorder</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.id} className={product.stock <= product.reorderLevel ? 'row-warning' : ''}>
                  <td>
                    <strong>{product.name}</strong>
                    <span className="table-sub">{product.supplier || 'No supplier'}</span>
                  </td>
                  <td>{product.sku}</td>
                  <td>
                    <span className="badge">{product.category}</span>
                  </td>
                  <td>{formatCurrency(product.price)}</td>
                  <td>{formatCurrency(product.cost)}</td>
                  <td>
                    {product.stock} {product.unit}
                  </td>
                  <td>{product.reorderLevel}</td>
                  <td>
                    <div className="action-group">
                      <button
                        type="button"
                        className="icon-btn"
                        title="Adjust stock"
                        onClick={() => setStockModal(product)}
                      >
                        <PackagePlus size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Edit"
                        onClick={() => openEdit(product)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        title="Delete"
                        onClick={() => {
                          if (window.confirm(`Delete ${product.name}?`)) {
                            deleteProduct(product.id)
                          }
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Product' : 'Add Product'}
        onClose={() => setModalOpen(false)}
      >
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Name
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input"
            />
          </label>
          <label>
            SKU
            <input
              required
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="input"
            />
          </label>
          <label>
            Category
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input"
            >
              {categories.product.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
          <label>
            Unit
            <select
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="input"
            >
              <option value="pcs">Pieces</option>
              <option value="kg">Kilograms</option>
              <option value="ltr">Liters</option>
              <option value="box">Box</option>
            </select>
          </label>
          <label>
            Selling Price
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="input"
            />
          </label>
          <label>
            Cost Price
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={form.cost}
              onChange={(e) => setForm({ ...form, cost: e.target.value })}
              className="input"
            />
          </label>
          <label>
            Stock
            <input
              required
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="input"
            />
          </label>
          <label>
            Reorder Level
            <input
              required
              type="number"
              min="0"
              value={form.reorderLevel}
              onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })}
              className="input"
            />
          </label>
          <label className="form-grid__full">
            Supplier
            <input
              value={form.supplier}
              onChange={(e) => setForm({ ...form, supplier: e.target.value })}
              className="input"
            />
          </label>
          <div className="form-actions form-grid__full">
            <button type="button" className="btn btn--ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              {editing ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!stockModal}
        title={`Adjust Stock — ${stockModal?.name ?? ''}`}
        onClose={() => setStockModal(null)}
        size="sm"
      >
        <form className="form-grid" onSubmit={handleStockAdjust}>
          <p className="muted">
            Current stock: <strong>{stockModal?.stock} {stockModal?.unit}</strong>
          </p>
          <label>
            Add or remove quantity
            <input
              type="number"
              placeholder="e.g. 10 or -5"
              value={stockDelta}
              onChange={(e) => setStockDelta(e.target.value)}
              className="input"
              required
            />
          </label>
          <div className="form-actions form-grid__full">
            <button type="button" className="btn btn--ghost" onClick={() => setStockModal(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              Update Stock
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
