import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { BASE_API_URL } from '../constants/api'
import {
  FiShoppingCart,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiCopy,
  FiSearch,
  FiUser,
  FiDollarSign,
  FiPackage,
  FiTrendingUp,
  FiPaperclip,
} from 'react-icons/fi'
import { useAuth } from '../contexts/AuthContext'
import ConfirmDeleteModal from './ConfirmDeleteModal'

function Orders() {
  const { getAuthHeaders } = useAuth()
  const [orders, setOrders] = useState([])
  const [filteredOrders, setFilteredOrders] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPaymentStatus, setFilterPaymentStatus] = useState('all')
  const [isLoading, setIsLoading] = useState(true)

  // Modal states
  const [isDeleteOrderOpen, setIsDeleteOrderOpen] = useState(false)
  const [orderToDelete, setOrderToDelete] = useState(null)
  const [isDeletingOrder, setIsDeletingOrder] = useState(false)
  const [cloningOrderId, setCloningOrderId] = useState(null)

  useEffect(() => {
    fetchOrders()
  }, [])

  useEffect(() => {
    let filtered = orders
    if (searchTerm) {
      filtered = filtered.filter(order =>
        (order.customer && order.customer.customer_name && order.customer.customer_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        order.id.toString().includes(searchTerm) ||
        (order.salesPerson && order.salesPerson.name && order.salesPerson.name.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }
    if (filterStatus && filterStatus !== 'all') {
      filtered = filtered.filter(order => order.status === filterStatus)
    }
    if (filterPaymentStatus && filterPaymentStatus !== 'all') {
      filtered = filtered.filter(order => order.payment_status === filterPaymentStatus)
    }
    setFilteredOrders(filtered)
  }, [orders, searchTerm, filterStatus, filterPaymentStatus])

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${BASE_API_URL}/api/orders`, {
        headers: {
          ...getAuthHeaders(),
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch orders')
      }

      const result = await response.json()

      if (result.success) {
        const ordersData = result.data.orders || []
        setOrders(ordersData)
        setFilteredOrders(ordersData)
      } else {
        console.error('Failed to fetch orders:', result.message)
        setOrders([])
        setFilteredOrders([])
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      setOrders([])
      setFilteredOrders([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteOrderConfirm = async () => {
    if (!orderToDelete) return

    setIsDeletingOrder(true)
    console.log('Attempting to delete order:', orderToDelete.id)

    try {
      // First, check if the order still exists by trying to fetch it
      const checkResponse = await fetch(`${BASE_API_URL}/api/orders/${orderToDelete.id}`, {
        headers: getAuthHeaders(),
      })

      if (!checkResponse.ok) {
        if (checkResponse.status === 404) {
          // Order doesn't exist, just refresh the list
          console.log('Order not found, refreshing list')
          await fetchOrders()
          setIsDeleteOrderOpen(false)
          setOrderToDelete(null)
          setIsDeletingOrder(false)
          alert('Order was already deleted or does not exist.')
          return
        }
        throw new Error('Failed to check order status')
      }

      // If order exists, proceed with deletion
      const deleteResponse = await fetch(`${BASE_API_URL}/api/orders/${orderToDelete.id}`, {
        method: 'DELETE',
        headers: {
          ...getAuthHeaders(),
        }
      })

      if (!deleteResponse.ok) {
        const errorData = await deleteResponse.json()
        console.error('Delete response error:', deleteResponse.status, errorData)
        throw new Error(errorData.message || 'Failed to delete order')
      }

      const result = await deleteResponse.json()
      console.log('Delete result:', result)

      if (result.success) {
        await fetchOrders()
        setIsDeleteOrderOpen(false)
        setOrderToDelete(null)
      } else {
        console.error('Failed to delete order:', result.message)
        alert('Failed to delete order: ' + result.message)
      }
    } catch (error) {
      console.error('Error deleting order:', error)
      alert('Error deleting order: ' + error.message)
    } finally {
      setIsDeletingOrder(false)
    }
  }

  const handleCloneOrder = async (order) => {
    setCloningOrderId(order.id)
    try {
      const response = await fetch(`${BASE_API_URL}/api/orders/${order.id}`, {
        headers: getAuthHeaders(),
      })
      if (!response.ok) throw new Error('Failed to fetch order for cloning')
      const result = await response.json()
      if (!result.success) throw new Error('Failed to get order data')
      const originalOrder = result.data

      const cloneData = {
        customer_id: originalOrder.customer_id,
        sales_person_id: originalOrder.sales_person_id,
        order_source: originalOrder.order_source,
        production_stage_id: originalOrder.production_stage_id,
        status: 'pending',
        payment_status: originalOrder.payment_status || 'pending',
        delivery_date: null, // Cloned orders start without delivery date (avoids "after:today" validation)
        notes: `Cloned from Order #${order.id} - ${originalOrder.notes || ''}`,
        order_items: originalOrder.orderItems ? originalOrder.orderItems.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
        })) : [],
      }

      const cloneResponse = await fetch(`${BASE_API_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(cloneData),
      })

      if (!cloneResponse.ok) {
        const errorData = await cloneResponse.json()
        throw new Error(errorData.message || 'Failed to clone order')
      }

      const cloneResult = await cloneResponse.json()
      if (cloneResult.success) {
        setOrders(prev => [cloneResult.data, ...prev])
        toast.success('Order cloned successfully!', { position: 'top-right', autoClose: 3000 })
      } else {
        throw new Error(cloneResult.message || 'Failed to clone order')
      }
    } catch (error) {
      console.error('Error cloning order:', error)
      toast.error(`Failed to clone order: ${error.message}`, { position: 'top-right', autoClose: 5000 })
    } finally {
      setCloningOrderId(null)
    }
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: 'var(--warning)', bg: 'rgba(245, 158, 11, 0.1)', label: 'Pending' },
      processing: { color: 'var(--info)', bg: 'rgba(59, 130, 246, 0.1)', label: 'Processing' },
      completed: { color: 'var(--success)', bg: 'rgba(16, 185, 129, 0.1)', label: 'Completed' },
      cancelled: { color: 'var(--error)', bg: 'rgba(239, 68, 68, 0.1)', label: 'Cancelled' },
    }

    const config = statusConfig[status] || statusConfig.pending

    return (
      <span
        className="badge"
        style={{
          background: config.bg,
          color: config.color,
          border: `1px solid ${config.color}33`
        }}
      >
        {config.label}
      </span>
    )
  }

  const getPaymentStatusBadge = (paymentStatus) => {
    const statusConfig = {
      pending: { color: 'var(--warning)', bg: 'rgba(245, 158, 11, 0.1)', label: 'Pending' },
      paid: { color: 'var(--success)', bg: 'rgba(16, 185, 129, 0.1)', label: 'Paid' },
      partial: { color: 'var(--info)', bg: 'rgba(59, 130, 246, 0.1)', label: 'Partial' },
      overdue: { color: 'var(--error)', bg: 'rgba(239, 68, 68, 0.1)', label: 'Overdue' },
      refunded: { color: 'var(--secondary)', bg: 'rgba(139, 69, 19, 0.1)', label: 'Refunded' },
      cancelled: { color: 'var(--gray-500)', bg: 'rgba(107, 114, 128, 0.1)', label: 'Cancelled' },
    }

    const config = statusConfig[paymentStatus] || statusConfig.pending

    return (
      <span
        className="badge"
        style={{
          background: config.bg,
          color: config.color,
          border: `1px solid ${config.color}33`
        }}
      >
        {config.label}
      </span>
    )
  }

  const orderStats = [
    { title: 'Total Orders', value: orders.length, change: '+3', icon: FiShoppingCart, color: 'var(--primary-500)', bg: 'rgba(59, 130, 246, 0.1)' },
    { title: 'Total Revenue', value: `$${orders.reduce((sum, order) => sum + parseFloat(order.total_amount), 0).toFixed(2)}`, change: '+$450', icon: FiDollarSign, color: 'var(--success)', bg: 'rgba(16, 185, 129, 0.1)' },
    { title: 'Pending Orders', value: orders.filter(o => o.status === 'pending').length, change: '+1', icon: FiTrendingUp, color: 'var(--warning)', bg: 'rgba(245, 158, 11, 0.1)' },
    { title: 'Paid Orders', value: orders.filter(o => o.payment_status === 'paid').length, change: '+2', icon: FiPackage, color: 'var(--success)', bg: 'rgba(16, 185, 129, 0.1)' },
  ]

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div className="grid-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card" style={{ padding: '1.5rem' }}>
              <div className="skeleton" style={{ height: 48, width: 48, borderRadius: '1rem', marginBottom: '1rem' }} />
              <div className="skeleton" style={{ height: 24, width: 100, marginBottom: '0.5rem' }} />
              <div className="skeleton" style={{ height: 32, width: 80 }} />
            </div>
          ))}
        </div>
        <div className="card" style={{ padding: '1.5rem' }}>
          <div className="skeleton" style={{ height: 32, width: 200, marginBottom: '1rem' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[...Array(8)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 60, width: '100%', borderRadius: '0.5rem' }} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="card" style={{ padding: '2rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'var(--gradient-secondary)', borderRadius: '1.5rem 1.5rem 0 0' }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>
            <div style={{ fontSize: '1.875rem', fontWeight: 900, color: 'var(--gray-800)', marginBottom: '0.5rem' }}>Order Management 🛒</div>
            <div style={{ fontSize: '1.125rem', color: 'var(--gray-600)', fontWeight: 500, maxWidth: 600 }}>Manage customer orders, track progress, and monitor sales performance from this central dashboard.</div>
          </div>
          <div style={{ width: 64, height: 64, background: 'var(--gradient-secondary)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-lg)' }}>
            <FiShoppingCart size={32} color="white" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          {orderStats.map((stat) => (
            <span key={stat.title} style={{ background: stat.bg, color: stat.color, padding: '0.5rem 1rem', borderRadius: 9999, fontSize: '0.875rem', fontWeight: 600, border: `1px solid ${stat.color}33` }}>
              {stat.title}: {stat.value}
            </span>
          ))}
        </div>
      </div>

      <div className="grid-4">
        {orderStats.map((stat) => (
          <div key={stat.title} className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ padding: '0.75rem', background: stat.bg, borderRadius: '0.5rem', color: stat.color }}>
                <stat.icon size={24} />
              </div>
              <span style={{ color: stat.change.startsWith('+') ? 'var(--success)' : 'var(--error)', fontSize: '0.875rem', fontWeight: 600 }}>{stat.change}</span>
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '0.5rem', fontWeight: 500 }}>{stat.title}</div>
            <div style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--gray-800)' }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, background: 'var(--gradient-primary)', borderRadius: '1.5rem 1.5rem 0 0' }} />
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--gray-100)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-800)', marginBottom: '0.25rem' }}>All Orders</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', fontWeight: 500 }}>Manage customer orders and track their progress</div>
            </div>
            <Link to="/orders/new" style={{ textDecoration: 'none' }}>
              <button
                className="btn btn-primary"
                style={{
                  padding: '0.75rem 1.5rem',
                  fontSize: '0.9375rem',
                  fontWeight: 600,
                  borderRadius: '0.75rem',
                  boxShadow: 'var(--shadow-md)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-1px)'
                  e.target.style.boxShadow = 'var(--shadow-lg)'
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)'
                  e.target.style.boxShadow = 'var(--shadow-md)'
                }}
              >
                <FiPlus size={18} />
                Add Order
              </button>
            </Link>
          </div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 400, flex: 1, minWidth: 200 }}>
              <input
                type="search"
                placeholder="Search orders by customer, sales person, or order ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input"
              />
            </div>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="select" style={{ width: 150 }}>
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select value={filterPaymentStatus} onChange={(e) => setFilterPaymentStatus(e.target.value)} className="select" style={{ width: 170 }}>
              <option value="all">All Payment Status</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="partial">Partial</option>
              <option value="overdue">Overdue</option>
              <option value="refunded">Refunded</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ paddingLeft: '1.5rem' }}>Order #</th>
                <th>Customer</th>
                <th>Sales Person</th>
                <th>Order Source</th>
                <th>Items</th>
                <th>Files</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Payment Status</th>
                <th>Delivery Date</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders && filteredOrders.length > 0 ? filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td style={{ paddingLeft: '1.5rem' }}>
                    <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>
                      #{order.id.toString().padStart(4, '0')}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                      {new Date(order.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{
                        width: '2.5rem',
                        height: '2.5rem',
                        background: order.customer && order.customer.customer_type === 'business' ? 'var(--warning)' : 'var(--primary-500)',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '0.875rem'
                      }}>
                        {order.customer ? order.customer.customer_name.charAt(0).toUpperCase() : '?'}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>{order.customer ? order.customer.customer_name : 'Unknown Customer'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{order.customer ? order.customer.customer_type : 'N/A'}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FiUser size={14} color="var(--gray-400)" />
                      <span style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                        {order.salesPerson && order.salesPerson.name ? order.salesPerson.name : 'N/A'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                      {order.order_source}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                      {order.orderItems ? order.orderItems.length : 0} item{(order.orderItems ? order.orderItems.length : 0) !== 1 ? 's' : ''}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <FiPaperclip size={14} color="var(--gray-400)" />
                      <span style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                        {order.orderFiles ? order.orderFiles.length : 0}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--success)' }}>
                      ${parseFloat(order.total_amount).toFixed(2)}
                    </div>
                  </td>
                  <td>
                    {getStatusBadge(order.status)}
                  </td>
                  <td>
                    {getPaymentStatusBadge(order.payment_status)}
                  </td>
                  <td>
                    <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                      {order.delivery_date ? new Date(order.delivery_date).toLocaleDateString() : 'Not set'}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div
                      className="btn-group"
                      style={{
                        display: 'inline-flex',
                        borderRadius: '0.75rem',
                        overflow: 'hidden',
                        border: '1px solid var(--gray-200)',
                        boxShadow: 'var(--shadow-sm)',
                      }}
                    >
                      <Link to={`/orders/${order.id}/edit`} style={{ textDecoration: 'none' }}>
                        <button
                          className="btn-text"
                          style={{
                            padding: '0.5rem 0.875rem',
                            fontSize: '0.8125rem',
                            fontWeight: 600,
                            color: 'var(--primary-600)',
                            background: 'transparent',
                            border: 'none',
                            borderRight: '1px solid var(--gray-200)',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            whiteSpace: 'nowrap',
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.background = 'var(--primary-50)'
                            e.target.style.color = 'var(--primary-700)'
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = 'transparent'
                            e.target.style.color = 'var(--primary-600)'
                          }}
                        >
                          Edit
                        </button>
                      </Link>
                      <button
                        className="btn-text"
                        style={{
                          padding: '0.5rem 0.875rem',
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          color: 'var(--info)',
                          background: 'transparent',
                          border: 'none',
                          borderRight: '1px solid var(--gray-200)',
                          cursor: cloningOrderId === order.id ? 'not-allowed' : 'pointer',
                          transition: 'all 0.2s ease',
                          whiteSpace: 'nowrap',
                          opacity: cloningOrderId === order.id ? 0.6 : 1,
                        }}
                        onClick={() => handleCloneOrder(order)}
                        disabled={cloningOrderId === order.id}
                        title="Duplicate order"
                        onMouseEnter={(e) => {
                          if (cloningOrderId !== order.id) {
                            e.target.style.background = 'rgba(59, 130, 246, 0.1)'
                            e.target.style.color = 'var(--primary-600)'
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent'
                          e.target.style.color = 'var(--info)'
                        }}
                      >
                        <FiCopy size={14} style={{ verticalAlign: 'middle', marginRight: '0.25rem' }} />
                        Duplicate
                      </button>
                      <button
                        className="btn-text"
                        style={{
                          padding: '0.5rem 0.875rem',
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          color: 'var(--error-600)',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          whiteSpace: 'nowrap',
                        }}
                        onClick={() => {
                          setOrderToDelete(order)
                          setIsDeleteOrderOpen(true)
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'var(--error-50)'
                          e.target.style.color = 'var(--error-700)'
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent'
                          e.target.style.color = 'var(--error-600)'
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="11" style={{ textAlign: 'center', padding: '3rem', color: 'var(--gray-500)' }}>
                    No orders found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      <ConfirmDeleteModal
        isOpen={isDeleteOrderOpen}
        onClose={() => setIsDeleteOrderOpen(false)}
        onConfirm={handleDeleteOrderConfirm}
        itemName={`Order #${orderToDelete?.id.toString().padStart(4, '0')}`}
        itemType="Order"
        isLoading={isDeletingOrder}
      />
    </div>
  )
}

export default Orders