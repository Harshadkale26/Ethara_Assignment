import { useEffect, useState } from 'react'
import Alert from '../components/Alert'
import api from '../api/client'

const emptyForm = {
  name: '',
  sku: '',
  price: '',
  quantity_in_stock: '',
}

export default function Products() {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const loadProducts = () => {
    api
      .getProducts()
      .then(setProducts)
      .catch((err) => setError(err.message))
  }

  useEffect(() => {
    loadProducts()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const validateForm = () => {
    if (!form.name.trim()) return 'Product name is required'
    if (!form.sku.trim()) return 'SKU is required'
    if (!form.price || Number(form.price) <= 0) return 'Price must be greater than 0'
    if (form.quantity_in_stock === '' || Number(form.quantity_in_stock) < 0) {
      return 'Quantity cannot be negative'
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

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      price: Number(form.price),
      quantity_in_stock: Number(form.quantity_in_stock),
    }

    try {
      if (editingId) {
        await api.updateProduct(editingId, payload)
        setSuccess('Product updated successfully')
      } else {
        await api.createProduct(payload)
        setSuccess('Product created successfully')
      }
      resetForm()
      loadProducts()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (product) => {
    setEditingId(product.id)
    setForm({
      name: product.name,
      sku: product.sku,
      price: String(product.price),
      quantity_in_stock: String(product.quantity_in_stock),
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return
    setError('')
    setSuccess('')
    try {
      await api.deleteProduct(id)
      setSuccess('Product deleted successfully')
      if (editingId === id) resetForm()
      loadProducts()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">Manage inventory items and stock levels</p>
        </div>
      </div>

      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />

      <div className="grid grid-2">
        <div className="card">
          <h2 style={{ marginTop: 0 }}>{editingId ? 'Update Product' : 'Add Product'}</h2>
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Product Name
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>
            <label>
              SKU / Code
              <input name="sku" value={form.sku} onChange={handleChange} required />
            </label>
            <label>
              Price
              <input
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                required
              />
            </label>
            <label>
              Quantity in Stock
              <input
                name="quantity_in_stock"
                type="number"
                min="0"
                value={form.quantity_in_stock}
                onChange={handleChange}
                required
              />
            </label>
            <div className="actions">
              <button className="btn btn-primary" type="submit" disabled={loading}>
                {editingId ? 'Update Product' : 'Add Product'}
              </button>
              {editingId && (
                <button className="btn btn-secondary" type="button" onClick={resetForm}>
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card">
          <h2 style={{ marginTop: 0 }}>Product List</h2>
          {products.length === 0 ? (
            <div className="empty-state">No products yet. Add your first product.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>SKU</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{product.sku}</td>
                      <td>${Number(product.price).toFixed(2)}</td>
                      <td>
                        {product.quantity_in_stock <= 10 ? (
                          <span className="badge badge-warning">{product.quantity_in_stock}</span>
                        ) : (
                          product.quantity_in_stock
                        )}
                      </td>
                      <td>
                        <div className="actions">
                          <button className="btn btn-secondary" onClick={() => handleEdit(product)}>
                            Edit
                          </button>
                          <button className="btn btn-danger" onClick={() => handleDelete(product.id)}>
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
