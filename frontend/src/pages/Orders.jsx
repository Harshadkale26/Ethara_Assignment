import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from '../components/Alert'
import api from '../api/client'

const emptyItem = { product_id: '', quantity: '' }

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [products, setProducts] = useState([])
  const [customerId, setCustomerId] = useState('')
  const [items, setItems] = useState([emptyItem])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const loadData = () => {
    Promise.all([api.getOrders(), api.getCustomers(), api.getProducts()])
      .then(([ordersData, customersData, productsData]) => {
        setOrders(ordersData)
        setCustomers(customersData)
        setProducts(productsData)
      })
      .catch((err) => setError(err.message))
  }

  useEffect(() => {
    loadData()
  }, [])

  const updateItem = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    )
  }

  const addItem = () => setItems((prev) => [...prev, { ...emptyItem }])

  const removeItem = (index) => {
    if (items.length === 1) return
    setItems((prev) => prev.filter((_, itemIndex) => itemIndex !== index))
  }

  const validateForm = () => {
    if (!customerId) return 'Select a customer'
    if (items.some((item) => !item.product_id || !item.quantity || Number(item.quantity) <= 0)) {
      return 'Each order item must include a product and positive quantity'
    }
    const productIds = items.map((item) => item.product_id)
    if (new Set(productIds).size !== productIds.length) {
      return 'Duplicate products are not allowed in one order'
    }
    return ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      await api.createOrder({
        customer_id: Number(customerId),
        items: items.map((item) => ({
          product_id: Number(item.product_id),
          quantity: Number(item.quantity),
        })),
      })
      setSuccess('Order created successfully')
      setCustomerId('')
      setItems([emptyItem])
      loadData()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Cancel and delete this order? Stock will be restored.')) return
    setError('')
    setSuccess('')
    try {
      await api.deleteOrder(id)
      setSuccess('Order deleted successfully')
      loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">Create and track customer orders</p>
        </div>
      </div>

      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />

      <div className="grid grid-2">
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Create Order</h2>
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Customer
              <select value={customerId} onChange={(event) => setCustomerId(event.target.value)} required>
                <option value="">Select customer</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.full_name} ({customer.email})
                  </option>
                ))}
              </select>
            </label>

            {items.map((item, index) => (
              <div key={index} className="card" style={{ boxShadow: 'none', background: '#f8fafc' }}>
                <label>
                  Product
                  <select
                    value={item.product_id}
                    onChange={(event) => updateItem(index, 'product_id', event.target.value)}
                    required
                  >
                    <option value="">Select product</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} - Stock: {product.quantity_in_stock} - ${Number(product.price).toFixed(2)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Quantity
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(event) => updateItem(index, 'quantity', event.target.value)}
                    required
                  />
                </label>
                {items.length > 1 && (
                  <button className="btn btn-danger" type="button" onClick={() => removeItem(index)}>
                    Remove Item
                  </button>
                )}
              </div>
            ))}

            <div className="actions">
              <button className="btn btn-secondary" type="button" onClick={addItem}>
                Add Another Product
              </button>
              <button className="btn btn-primary" type="submit" disabled={loading}>
                Create Order
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <h2 style={{ marginTop: 0 }}>Order List</h2>
          {orders.length === 0 ? (
            <div className="empty-state">No orders yet.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.customer?.full_name || order.customer_id}</td>
                      <td>${Number(order.total_amount).toFixed(2)}</td>
                      <td>
                        <span className="badge badge-success">{order.status}</span>
                      </td>
                      <td>
                        <div className="actions">
                          <Link className="btn btn-secondary" to={`/orders/${order.id}`}>
                            View
                          </Link>
                          <button className="btn btn-danger" onClick={() => handleDelete(order.id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
