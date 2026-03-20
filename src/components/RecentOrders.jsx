function getInitials(name) {
  if (!name || typeof name !== 'string') return '??'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

function getStatusColor(status) {
  switch (status) {
    case 'completed': return 'var(--success)'
    case 'processing': return 'var(--primary-600)'
    case 'pending': return 'var(--warning)'
    case 'cancelled': return 'var(--error)'
    default: return 'var(--gray-500)'
  }
}

function getStatusBg(status) {
  switch (status) {
    case 'completed': return 'rgba(16, 185, 129, 0.1)'
    case 'processing': return 'rgba(14, 165, 233, 0.1)'
    case 'pending': return 'rgba(245, 158, 11, 0.1)'
    case 'cancelled': return 'rgba(239, 68, 68, 0.1)'
    default: return 'var(--gray-100)'
  }
}

function RecentOrders({ orders = [] }) {
  const displayOrders = Array.isArray(orders) ? orders.slice(0, 10) : []

  return (
    <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, background: 'var(--gradient-success)', borderRadius: '1.5rem 1.5rem 0 0' }} />
      <div style={{ padding: '2rem', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-800)', marginBottom: '0.25rem' }}>Recent Orders</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', fontWeight: 500 }}>Latest customer transactions</div>
        </div>
        <div style={{ width: 48, height: 48, background: 'var(--gradient-success)', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 24, height: 24, background: 'white', borderRadius: 4, opacity: 0.8 }} />
        </div>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {displayOrders.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--gray-500)' }}>
                  No orders yet
                </td>
              </tr>
            ) : (
              displayOrders.map((order) => {
                const customerName = order.customer?.customer_name || '—'
                const customerEmail = order.customer?.email || ''
                const productNames = (order.orderItems || order.order_items || [])?.map(oi => oi.product?.product_name).filter(Boolean).join(', ') || '—'
                return (
                  <tr key={order.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--primary-600)' }}>#{order.id}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="avatar avatar-sm">{getInitials(customerName)}</div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>{customerName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{customerEmail}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontWeight: 500, color: 'var(--gray-700)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>{productNames}</td>
                    <td style={{ fontWeight: 700, color: 'var(--gray-800)' }}>${parseFloat(order.total_amount || 0).toFixed(2)}</td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          background: getStatusBg(order.status),
                          color: getStatusColor(order.status),
                          border: `1px solid ${getStatusColor(order.status)}33`,
                        }}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--gray-600)', fontWeight: 500 }}>
                      {order.created_at ? new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default RecentOrders
