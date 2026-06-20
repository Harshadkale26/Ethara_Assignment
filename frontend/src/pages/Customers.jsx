import { useEffect, useState } from 'react'
import Alert from '../components/Alert'
import api from '../api/client'

const emptyForm = {
  full_name: '',
  email: '',
  phone: '',
}

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const loadCustomers = () => {
    api
      .getCustomers()
      .then(setCustomers)
      .catch((err) => setError(err.message))
  }

  useEffect(() => {
    loadCustomers()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const validateForm = () => {
    if (!form.full_name.trim()) return 'Full name is required'
    if (!form.email.trim()) return 'Email is required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return 'Enter a valid email'
    if (!form.phone.trim() || form.phone.trim().length < 5) return 'Enter a valid phone number'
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
      await api.createCustomer({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      })
      setSuccess('Customer created successfully')
      setForm(emptyForm)
      loadCustomers()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer?')) return
    setError('')
    setSuccess('')
    try {
      await api.deleteCustomer(id)
      setSuccess('Customer deleted successfully')
      loadCustomers()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="page-subtitle">Manage customer records</p>
        </div>
      </div>

      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />

      <div className="grid grid-2">
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Add Customer</h2>
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Full Name
              <input name="full_name" value={form.full_name} onChange={handleChange} required />
            </label>
            <label>
              Email Address
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </label>
            <label>
              Phone Number
              <input name="phone" value={form.phone} onChange={handleChange} required />
            </label>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              Add Customer
            </button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ marginTop: 0 }}>Customer List</h2>
          {customers.length === 0 ? (
            <div className="empty-state">No customers yet.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id}>
                      <td>{customer.full_name}</td>
                      <td>{customer.email}</td>
                      <td>{customer.phone}</td>
                      <td>
                        <button className="btn btn-danger" onClick={() => handleDelete(customer.id)}>
                          Delete
                        </button>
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
