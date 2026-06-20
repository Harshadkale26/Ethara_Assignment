import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Alert from '../components/Alert'
import api from '../api/client'

export default function OrderDetails() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .getOrder(id)
      .then(setOrder)
      .catch((err) => setError(err.message))
  }, [id])

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Order #{id}</h1>
          <p className="page-subtitle">Detailed order information</p>
        </div>
        <Link className="btn btn-secondary" to="/orders">
          Back to Orders
        </Link>
      </div>

      <Alert type="error" message={error} onClose={() => setError('')} />

      {!order ? (
        <div className="card empty-state">Loading order details...</div>
      ) : (
        <div className="grid grid-2">
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Customer</h2>
            <p><strong>Name:</strong> {order.customer?.full_name}</p>
            <p><strong>Email:</strong> {order.customer?.email}</p>
            <p><strong>Phone:</strong> {order.customer?.phone}</p>
            <p><strong>Status:</strong> {order.status}</p>
            <p><strong>Created:</strong> {new Date(order.created_at).toLocaleString()}</p>
            <p><strong>Total Amount:</strong> ${Number(order.total_amount).toFixed(2)}</p>
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>Order Items</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.product?.name || item.product_id}</td>
                      <td>{item.product?.sku || '-'}</td>
                      <td>{item.quantity}</td>
                      <td>${Number(item.unit_price).toFixed(2)}</td>
                      <td>${Number(item.subtotal).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
