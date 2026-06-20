export default function Alert({ type = 'success', message, onClose }) {
  if (!message) return null

  return (
    <div className={`alert alert-${type}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
        <span>{message}</span>
        {onClose && (
          <button className="btn btn-secondary" style={{ padding: '0.2rem 0.6rem' }} onClick={onClose}>
            ×
          </button>
        )}
      </div>
    </div>
  )
}
