import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from '../components/Alert'
import api from '../api/client'

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .getDashboard()
      .then(setSummary)
      .catch((err) => setError(err.message))
  }, [])

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your inventory and orders</p>
        </div>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {!summary ? (
        <div className="card empty-state">Loading dashboard...</div>
      ) : (
        <>
          <div className="grid grid-4" style={{ marginBottom: '1.5rem' }}>
            <div className="card stat-card">
              <div className="stat-label">Total Products</div>
              <div className="stat-value">{summary.total_products}</div>
            </div>
            <div className="card stat-card">
              <div className="stat-label">Total Customers</div>
              <div className="stat-value">{summary.total_customers}</div>
            </div>
            <div className="card stat-card">
              <div className="stat-label">Total Orders</div>
              <div className="stat-value">{summary.total_orders}</div>
            </div>
            <div className="card stat-card">
              <div className="stat-label">Low Stock Items</div>
              <div className="stat-value">{summary.low_stock_products.length}</div>
            </div>
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>Low Stock Products</h2>
            {summary.low_stock_products.length === 0 ? (
              <div className="empty-state">All products are sufficiently stocked.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>SKU</th>
                      <th>Price</th>
                      <th>Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.low_stock_products.map((product) => (
                      <tr key={product.id}>
                        <td>{product.name}</td>
                        <td>{product.sku}</td>
                        <td>${Number(product.price).toFixed(2)}</td>
                        <td>
                          <span className="badge badge-warning">{product.quantity_in_stock}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div style={{ marginTop: '1rem' }}>
            <Link to="/products" className="btn btn-primary">
              Manage Products
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
