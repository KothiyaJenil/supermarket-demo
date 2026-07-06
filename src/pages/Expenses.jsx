import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import Modal from '../components/Modal'
import EmptyState from '../components/EmptyState'
import { formatCurrency, formatDate, toInputDate } from '../utils/formatters'

const emptyExpense = {
  title: '',
  category: 'Supplies',
  amount: '',
  date: toInputDate(),
  vendor: '',
  notes: '',
}

export default function Expenses() {
  const { expenses, categories, addExpense, updateExpense, deleteExpense } = useStore()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyExpense)

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      const matchesSearch =
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.vendor.toLowerCase().includes(search.toLowerCase())
      const matchesCategory = categoryFilter === 'all' || e.category === categoryFilter
      return matchesSearch && matchesCategory
    })
  }, [expenses, search, categoryFilter])

  const total = filtered.reduce((sum, e) => sum + e.amount, 0)

  function openCreate() {
    setEditing(null)
    setForm({ ...emptyExpense, date: toInputDate() })
    setModalOpen(true)
  }

  function openEdit(expense) {
    setEditing(expense)
    setForm({
      title: expense.title,
      category: expense.category,
      amount: String(expense.amount),
      date: expense.date.slice(0, 10),
      vendor: expense.vendor,
      notes: expense.notes,
    })
    setModalOpen(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    const payload = {
      title: form.title.trim(),
      category: form.category,
      amount: Number(form.amount),
      date: new Date(form.date).toISOString(),
      vendor: form.vendor.trim(),
      notes: form.notes.trim(),
    }

    if (editing) {
      updateExpense({ ...editing, ...payload })
    } else {
      addExpense(payload)
    }
    setModalOpen(false)
  }

  return (
    <div className="page">
      <div className="page-toolbar">
        <div className="toolbar-filters">
          <input
            type="search"
            placeholder="Search expenses..."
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
            {categories.expense.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div className="toolbar-summary">
          <span className="muted">Filtered total:</span>
          <strong>{formatCurrency(total)}</strong>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          <Plus size={16} /> Add Expense
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No expenses found"
          description="Record rent, salaries, utilities and other business costs."
          action={
            <button type="button" className="btn btn--primary" onClick={openCreate}>
              <Plus size={16} /> Add Expense
            </button>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Title</th>
                <th>Category</th>
                <th>Vendor</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((expense) => (
                <tr key={expense.id}>
                  <td>{formatDate(expense.date)}</td>
                  <td>
                    <strong>{expense.title}</strong>
                    {expense.notes && <span className="table-sub">{expense.notes}</span>}
                  </td>
                  <td>
                    <span className="badge badge--muted">{expense.category}</span>
                  </td>
                  <td>{expense.vendor || '—'}</td>
                  <td>{formatCurrency(expense.amount)}</td>
                  <td>
                    <div className="action-group">
                      <button
                        type="button"
                        className="icon-btn"
                        title="Edit"
                        onClick={() => openEdit(expense)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        title="Delete"
                        onClick={() => {
                          if (window.confirm(`Delete expense "${expense.title}"?`)) {
                            deleteExpense(expense.id)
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
        title={editing ? 'Edit Expense' : 'Add Expense'}
        onClose={() => setModalOpen(false)}
      >
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Title
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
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
              {categories.expense.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
          <label>
            Amount
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="input"
            />
          </label>
          <label>
            Date
            <input
              required
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="input"
            />
          </label>
          <label className="form-grid__full">
            Vendor
            <input
              value={form.vendor}
              onChange={(e) => setForm({ ...form, vendor: e.target.value })}
              className="input"
            />
          </label>
          <label className="form-grid__full">
            Notes
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input"
            />
          </label>
          <div className="form-actions form-grid__full">
            <button type="button" className="btn btn--ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              {editing ? 'Save Changes' : 'Add Expense'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
