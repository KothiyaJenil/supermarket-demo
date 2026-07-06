import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  IndianRupee,
  TrendingUp,
  Package,
  AlertTriangle,
  ArrowRight,
  Wallet,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import StatCard from '../components/StatCard'
import { formatCurrency, formatDateTime, isSameDay, isInMonth } from '../utils/formatters'

export default function Dashboard() {
  const { products, sales, expenses } = useStore()
  const today = new Date()

  const stats = useMemo(() => {
    const todaySales = sales.filter((s) => isSameDay(s.createdAt, today))
    const monthSales = sales.filter((s) => isInMonth(s.createdAt, today))
    const monthExpenses = expenses.filter((e) => isInMonth(e.date, today))

    const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0)
    const monthRevenue = monthSales.reduce((sum, s) => sum + s.total, 0)
    const monthExpenseTotal = monthExpenses.reduce((sum, e) => sum + e.amount, 0)
    const lowStock = products.filter((p) => p.stock <= p.reorderLevel)
    const inventoryValue = products.reduce((sum, p) => sum + p.stock * p.cost, 0)

    return {
      todayRevenue,
      todaySalesCount: todaySales.length,
      monthRevenue,
      monthExpenseTotal,
      monthProfit: monthRevenue - monthExpenseTotal,
      lowStock,
      inventoryValue,
      productCount: products.length,
    }
  }, [products, sales, expenses, today])

  const recentSales = sales.slice(0, 5)
  const recentExpenses = expenses.slice(0, 5)

  return (
    <div className="page">
      <section className="stats-grid">
        <StatCard
          label="Today's Sales"
          value={formatCurrency(stats.todayRevenue)}
          hint={`${stats.todaySalesCount} transactions`}
          icon={IndianRupee}
          tone="primary"
        />
        <StatCard
          label="Monthly Revenue"
          value={formatCurrency(stats.monthRevenue)}
          hint="Current month"
          icon={TrendingUp}
          tone="success"
        />
        <StatCard
          label="Monthly Expenses"
          value={formatCurrency(stats.monthExpenseTotal)}
          hint="Current month"
          icon={Wallet}
          tone="warning"
        />
        <StatCard
          label="Inventory Value"
          value={formatCurrency(stats.inventoryValue)}
          hint={`${stats.productCount} products`}
          icon={Package}
          tone="default"
        />
      </section>

      <section className="panel-grid">
        <div className="panel">
          <div className="panel__header">
            <h2>Low Stock Alerts</h2>
            <Link to="/products" className="text-link">
              View inventory <ArrowRight size={14} />
            </Link>
          </div>
          {stats.lowStock.length === 0 ? (
            <p className="muted">All products are above reorder level.</p>
          ) : (
            <ul className="alert-list">
              {stats.lowStock.slice(0, 6).map((product) => (
                <li key={product.id} className="alert-list__item">
                  <AlertTriangle size={16} />
                  <div>
                    <strong>{product.name}</strong>
                    <span>
                      {product.stock} {product.unit} left (reorder at {product.reorderLevel})
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="panel">
          <div className="panel__header">
            <h2>Monthly Profit</h2>
          </div>
          <div className="profit-display">
            <strong className={stats.monthProfit >= 0 ? 'text-success' : 'text-danger'}>
              {formatCurrency(stats.monthProfit)}
            </strong>
            <p className="muted">Revenue minus expenses this month</p>
          </div>
        </div>
      </section>

      <section className="panel-grid">
        <div className="panel">
          <div className="panel__header">
            <h2>Recent Sales</h2>
            <Link to="/sales" className="text-link">
              New sale <ArrowRight size={14} />
            </Link>
          </div>
          {recentSales.length === 0 ? (
            <p className="muted">No sales recorded yet.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {recentSales.map((sale) => (
                  <tr key={sale.id}>
                    <td>{formatDateTime(sale.createdAt)}</td>
                    <td>{sale.items.length}</td>
                    <td>{formatCurrency(sale.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="panel">
          <div className="panel__header">
            <h2>Recent Expenses</h2>
            <Link to="/expenses" className="text-link">
              Add expense <ArrowRight size={14} />
            </Link>
          </div>
          {recentExpenses.length === 0 ? (
            <p className="muted">No expenses recorded yet.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentExpenses.map((expense) => (
                  <tr key={expense.id}>
                    <td>{expense.title}</td>
                    <td>{expense.category}</td>
                    <td>{formatCurrency(expense.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  )
}
