import { useMemo, useState } from 'react'
import { useStore } from '../context/StoreContext'
import StatCard from '../components/StatCard'
import { formatCurrency, toInputDate } from '../utils/formatters'

export default function Reports() {
  const { products, sales, expenses } = useStore()
  const [startDate, setStartDate] = useState(() => {
    const d = new Date()
    d.setDate(1)
    return toInputDate(d)
  })
  const [endDate, setEndDate] = useState(toInputDate())

  const report = useMemo(() => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    end.setHours(23, 59, 59, 999)

    const filteredSales = sales.filter((s) => {
      const d = new Date(s.createdAt)
      return d >= start && d <= end
    })

    const filteredExpenses = expenses.filter((e) => {
      const d = new Date(e.date)
      return d >= start && d <= end
    })

    const revenue = filteredSales.reduce((sum, s) => sum + s.total, 0)
    const expenseTotal = filteredExpenses.reduce((sum, e) => sum + e.amount, 0)
    const profit = revenue - expenseTotal
    const transactions = filteredSales.length

    const productSales = {}
    filteredSales.forEach((sale) => {
      sale.items.forEach((item) => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = {
            name: item.name,
            quantity: 0,
            revenue: 0,
          }
        }
        productSales[item.productId].quantity += item.quantity
        productSales[item.productId].revenue += item.subtotal
      })
    })

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    const expenseByCategory = filteredExpenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount
      return acc
    }, {})

    const categoryBreakdown = Object.entries(expenseByCategory)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)

    const inventoryValue = products.reduce((sum, p) => sum + p.stock * p.cost, 0)
    const lowStockCount = products.filter((p) => p.stock <= p.reorderLevel).length

    return {
      revenue,
      expenseTotal,
      profit,
      transactions,
      topProducts,
      categoryBreakdown,
      inventoryValue,
      lowStockCount,
    }
  }, [products, sales, expenses, startDate, endDate])

  return (
    <div className="page">
      <div className="page-toolbar">
        <div className="toolbar-filters">
          <label>
            From
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input"
            />
          </label>
          <label>
            To
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input"
            />
          </label>
        </div>
      </div>

      <section className="stats-grid">
        <StatCard label="Revenue" value={formatCurrency(report.revenue)} hint={`${report.transactions} sales`} tone="success" />
        <StatCard label="Expenses" value={formatCurrency(report.expenseTotal)} hint="Selected period" tone="warning" />
        <StatCard
          label="Net Profit"
          value={formatCurrency(report.profit)}
          hint={report.profit >= 0 ? 'Positive' : 'Negative'}
          tone={report.profit >= 0 ? 'primary' : 'danger'}
        />
        <StatCard
          label="Inventory Value"
          value={formatCurrency(report.inventoryValue)}
          hint={`${report.lowStockCount} low stock items`}
          tone="default"
        />
      </section>

      <section className="panel-grid">
        <div className="panel">
          <div className="panel__header">
            <h2>Top Selling Products</h2>
          </div>
          {report.topProducts.length === 0 ? (
            <p className="muted">No sales in this period.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty Sold</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {report.topProducts.map((item) => (
                  <tr key={item.name}>
                    <td>{item.name}</td>
                    <td>{item.quantity}</td>
                    <td>{formatCurrency(item.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="panel">
          <div className="panel__header">
            <h2>Expenses by Category</h2>
          </div>
          {report.categoryBreakdown.length === 0 ? (
            <p className="muted">No expenses in this period.</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {report.categoryBreakdown.map((item) => (
                  <tr key={item.category}>
                    <td>{item.category}</td>
                    <td>{formatCurrency(item.amount)}</td>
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
