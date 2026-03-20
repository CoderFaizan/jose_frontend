import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { BASE_API_URL } from '../constants/api'
import {
  FiSave,
  FiX,
  FiPlus,
  FiTrash2,
  FiShoppingCart,
  FiPackage,
  FiUser,
  FiDollarSign,
  FiPaperclip,
  FiDownload,
  FiFile,
  FiFileText,
  FiImage,
} from 'react-icons/fi'
import { toast } from 'react-toastify'
import { useAuth } from '../contexts/AuthContext'
import AddModal from './AddModal'

function OrderForm() {
  const { getAuthHeaders } = useAuth()
  const navigate = useNavigate()
  const { id, action } = useParams()
  const isEditing = !!id && id !== 'new' // If there's an id parameter and it's not 'new', we're editing

  // Form data state
  const [formData, setFormData] = useState({
    customer_id: '',
    sales_person_id: '',
    order_source: '',
    production_stage_id: '',
    status: 'pending',
    payment_status: 'pending',
    delivery_date: '',
    notes: '',
    order_items: [{ product_id: '', quantity: 1 }],
  })

  // File handling state
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [existingFiles, setExistingFiles] = useState([])

  // Dropdown data
  const [customers, setCustomers] = useState([])
  const [users, setUsers] = useState([])
  const [products, setProducts] = useState([])
  const [productionStages, setProductionStages] = useState([])

  // Loading states
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isOrderLoaded, setIsOrderLoaded] = useState(false)

  // Add Customer modal
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false)
  const [isAddingCustomer, setIsAddingCustomer] = useState(false)


  // Order sources
  const orderSources = [
    'Manual',
    'Email',
    'Web Impresión Creativa',
    'Web FinderGraphic',
    'Web CreatuCorcho',
  ]

  const statuses = [
    { value: 'pending', label: 'Pending' },
    { value: 'processing', label: 'Processing' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

  const paymentStatuses = [
    { value: 'pending', label: 'Pending' },
    { value: 'paid', label: 'Paid' },
    { value: 'partial', label: 'Partial' },
    { value: 'overdue', label: 'Overdue' },
    { value: 'refunded', label: 'Refunded' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

  useEffect(() => {
    // Reset form data when switching between create/edit modes or when id changes
    const initialData = {
      customer_id: '',
      sales_person_id: '',
      order_source: '',
      production_stage_id: '',
      status: 'pending',
      payment_status: 'pending',
      delivery_date: '',
      notes: '',
      order_items: [{ product_id: '', quantity: 1 }],
    }
    setFormData(initialData)
    setUploadedFiles([])
    setExistingFiles([])
    setIsOrderLoaded(false)

    fetchDropdownData()
    if (isEditing && id) {
      fetchOrder()
    } else {
      setIsOrderLoaded(true)
    }
  }, [id, isEditing])

  const fetchDropdownData = async () => {
    try {
      const [customersRes, usersRes, productsRes, stagesRes] = await Promise.all([
        fetch(`${BASE_API_URL}/api/customers`, { headers: getAuthHeaders() }),
        fetch(`${BASE_API_URL}/api/users`, { headers: getAuthHeaders() }),
        fetch(`${BASE_API_URL}/api/products`, { headers: getAuthHeaders() }),
        fetch(`${BASE_API_URL}/api/production-stages`, { headers: getAuthHeaders() }),
      ])

      const [customersData, usersData, productsData, stagesData] = await Promise.all([
        customersRes.json(),
        usersRes.json(),
        productsRes.json(),
        stagesRes.json(),
      ])

      setCustomers(customersData.success ? customersData.data.customers : [])
      setUsers(usersData.success ? usersData.data.data : [])
      setProducts(productsData.success ? productsData.data.data : [])
      setProductionStages(stagesData.success ? stagesData.data.production_stages : [])
    } catch (error) {
      console.error('Error fetching dropdown data:', error)
    }
  }

  const fetchOrder = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`${BASE_API_URL}/api/orders/${id}`, {
        headers: getAuthHeaders(),
      })

      if (!response.ok) throw new Error('Failed to fetch order')

      const result = await response.json()

      if (result.success) {
        const order = result.data

        // Ensure orderItems exists and is an array, default to empty array with one empty item
        const orderItems = Array.isArray(order.orderItems) ? order.orderItems : []

        const orderItemsData = orderItems.length > 0 ? orderItems.map(item => ({
          product_id: item.product_id?.toString() || '',
          quantity: item.quantity || 1,
        })) : [{ product_id: '', quantity: 1 }]

        setFormData({
          customer_id: order.customer_id?.toString() || '',
          sales_person_id: order.sales_person_id?.toString() || '',
          order_source: order.order_source || '',
          production_stage_id: order.production_stage_id ? order.production_stage_id.toString() : '',
          status: order.status || 'pending',
          payment_status: order.payment_status || 'pending',
          delivery_date: order.delivery_date ? order.delivery_date.split('T')[0] : '',
          notes: order.notes || '',
          order_items: orderItemsData,
        })
        setExistingFiles(order.orderFiles || [])
        setIsOrderLoaded(true)
      }
    } catch (error) {
      console.error('Error fetching order:', error)
      alert('Error loading order data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleOrderItemChange = (index, field, value) => {
    const updatedItems = [...formData.order_items]
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value,
    }
    setFormData(prev => ({
      ...prev,
      order_items: updatedItems,
    }))
  }

  const addOrderItem = () => {
    setFormData(prev => ({
      ...prev,
      order_items: [...prev.order_items, { product_id: '', quantity: 1 }],
    }))
  }

  const removeOrderItem = (index) => {
    if (formData.order_items.length > 1) {
      const updatedItems = formData.order_items.filter((_, i) => i !== index)
      setFormData(prev => ({
        ...prev,
        order_items: updatedItems,
      }))
    }
  }

  const calculateTotal = () => {
    return formData.order_items.reduce((total, item) => {
      const product = products.find(p => p.id.toString() === item.product_id)
      if (product && item.quantity) {
        return total + (parseFloat(product.selling_price) * parseInt(item.quantity))
      }
      return total
    }, 0)
  }

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files)
    setUploadedFiles(prev => [...prev, ...files])
  }

  const removeUploadedFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const removeExistingFile = async (fileId, fileName) => {
    if (!confirm(`Are you sure you want to delete "${fileName}"?`)) return

    try {
      const response = await fetch(`${BASE_API_URL}/api/orders/${id}/files/${fileId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      })

      if (!response.ok) {
        throw new Error('Failed to delete file')
      }

      setExistingFiles(prev => prev.filter(file => file.id !== fileId))
    } catch (error) {
      console.error('Error deleting file:', error)
      alert('Error deleting file: ' + error.message)
    }
  }

  const downloadFile = (file) => {
    // Create download link for existing files
    const link = document.createElement('a')
    link.href = `${BASE_API_URL}/storage/${file.file_path}`
    link.download = file.original_name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleAddCustomer = async (formData) => {
    setIsAddingCustomer(true)
    try {
      const payload = {
        customer_name: formData.customer_name,
        email: formData.email,
        phone: formData.phone || null,
        address: formData.address || null,
        tax_number: formData.tax_number || null,
        city: formData.city || null,
        customer_type: formData.customer_type || 'individual',
        status: formData.status || 'active',
        vip: !!formData.vip,
      }

      const response = await fetch(`${BASE_API_URL}/api/customers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (!response.ok) {
        const errorMsg = result.message || (result.errors ? Object.values(result.errors).flat().join(' ') : 'Failed to create customer')
        throw new Error(errorMsg)
      }

      if (result.success) {
        // Refresh customer dropdown from database
        await fetchDropdownData()
        // Select the newly created customer in the dropdown
        handleInputChange('customer_id', result.data.id.toString())
        setIsAddCustomerOpen(false)
        toast.success('Customer added successfully', { position: 'top-right', autoClose: 3000 })
      } else {
        throw new Error(result.message || 'Failed to create customer')
      }
    } catch (error) {
      console.error('Error creating customer:', error)
      toast.error(`Error: ${error.message}`, { position: 'top-right', autoClose: 5000 })
    } finally {
      setIsAddingCustomer(false)
    }
  }

  const getFileIcon = (fileType) => {
    const type = fileType.toLowerCase()
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(type)) {
      return FiImage
    } else if (['pdf', 'doc', 'docx'].includes(type)) {
      return FiFileText
    }
    return FiFile
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validate required fields
    if (!formData.customer_id || !formData.sales_person_id || !formData.order_source) {
      alert('Please fill in all required fields')
      return
    }

    // Validate order items
    const validItems = formData.order_items.filter(item => item.product_id && item.quantity > 0)
    if (validItems.length === 0) {
      alert('Please add at least one product to the order')
      return
    }

    // Check for duplicate products
    const productIds = validItems.map(item => item.product_id)
    if (new Set(productIds).size !== productIds.length) {
      alert('Duplicate products are not allowed in the same order')
      return
    }

    setIsSaving(true)

    try {
      const submitData = new FormData()
      // Laravel method spoofing: use PUT for update (required by apiResource)
      if (isEditing) {
        submitData.append('_method', 'PUT')
      }
      Object.keys(formData).forEach(key => {
        if (key === 'order_items') {
          // Append as form-encoded array so Laravel receives an array (not a JSON string)
          validItems.forEach((item, i) => {
            submitData.append(`order_items[${i}][product_id]`, item.product_id)
            submitData.append(`order_items[${i}][quantity]`, String(item.quantity))
          })
        } else if (formData[key] !== null && formData[key] !== undefined) {
          submitData.append(key, formData[key])
        }
      })

      // Add uploaded files
      uploadedFiles.forEach((file, index) => {
        submitData.append(`files[${index}]`, file)
      })

      const url = isEditing
        ? `${BASE_API_URL}/api/orders/${id}`
        : `${BASE_API_URL}/api/orders`

      const response = await fetch(url, {
        method: 'POST', // POST for FormData; _method=PUT spoofs PUT for Laravel when editing
        headers: {
          ...getAuthHeaders(),
          // Don't set Content-Type, let browser set it for FormData
        },
        body: submitData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || `Failed to ${isEditing ? 'update' : 'create'} order`)
      }

      const result = await response.json()

      if (result.success) {
        navigate('/orders')
      } else {
        throw new Error(result.message || `Failed to ${isEditing ? 'update' : 'create'} order`)
      }
    } catch (error) {
      console.error(`Error ${isEditing ? 'updating' : 'creating'} order:`, error)
      alert(`Error ${isEditing ? 'updating' : 'creating'} order: ${error.message}`)
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading || (isEditing && !isOrderLoaded)) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>
          {isEditing ? 'Loading Order...' : 'Loading...'}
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
            <div style={{ fontSize: '1.875rem', fontWeight: 900, color: 'var(--gray-800)', marginBottom: '0.5rem' }}>
              {isEditing ? 'Edit Order' : 'Create New Order'} 🛒
            </div>
            <div style={{ fontSize: '1.125rem', color: 'var(--gray-600)', fontWeight: 500 }}>
              {isEditing ? 'Update order details and products' : 'Add a new customer order with products'}
            </div>
          </div>
          <div style={{ width: 64, height: 64, background: 'var(--gradient-secondary)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-lg)' }}>
            <FiShoppingCart size={32} color="white" />
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Order Details */}
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-800)', marginBottom: '1.5rem', borderBottom: '2px solid var(--gray-100)', paddingBottom: '1rem' }}>
            Order Details
          </div>

          <div className="grid-2" style={{ gap: '1.5rem' }}>
            <div>
              <label className="form-label">
                Customer <span style={{ color: 'var(--error)' }}>*</span>
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'stretch' }}>
                <select
                  value={formData.customer_id}
                  onChange={(e) => handleInputChange('customer_id', e.target.value)}
                  className="select"
                  required
                  style={{ flex: 1 }}
                >
                  <option value="">Select Customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.customer_name} ({customer.customer_type}){customer.vip ? ' ★ VIP' : ''}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setIsAddCustomerOpen(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0.5rem 0.75rem',
                    background: 'var(--primary-500)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    flexShrink: 0,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--primary-600)'
                    e.currentTarget.style.transform = 'scale(1.02)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'var(--primary-500)'
                    e.currentTarget.style.transform = 'scale(1)'
                  }}
                  title="Add new customer"
                >
                  <FiPlus size={20} />
                </button>
              </div>
            </div>

            <div>
              <label className="form-label">
                Sales Person <span style={{ color: 'var(--error)' }}>*</span>
              </label>
              <select
                value={formData.sales_person_id}
                onChange={(e) => handleInputChange('sales_person_id', e.target.value)}
                className="select"
                required
              >
                <option value="">Select Sales Person</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">
                Order Source <span style={{ color: 'var(--error)' }}>*</span>
              </label>
              <select
                value={formData.order_source}
                onChange={(e) => handleInputChange('order_source', e.target.value)}
                className="select"
                required
              >
                <option value="">Select Order Source</option>
                {orderSources.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Production Stage</label>
              <select
                value={formData.production_stage_id}
                onChange={(e) => handleInputChange('production_stage_id', e.target.value)}
                className="select"
              >
                <option value="">Select Production Stage (Optional)</option>
                {productionStages.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    {stage.stage_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Delivery Date</label>
              <input
                type="date"
                value={formData.delivery_date}
                onChange={(e) => handleInputChange('delivery_date', e.target.value)}
                className="input"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div>
              <label className="form-label">Status</label>
              <select
                value={formData.status}
                onChange={(e) => handleInputChange('status', e.target.value)}
                className="select"
              >
                {statuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Payment Status</label>
              <select
                value={formData.payment_status}
                onChange={(e) => handleInputChange('payment_status', e.target.value)}
                className="select"
              >
                {paymentStatuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                className="textarea"
                placeholder="Add any notes about this order..."
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '2px solid var(--gray-100)', paddingBottom: '1rem' }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-800)' }}>
              Order Items
            </div>
            <button
              type="button"
              onClick={addOrderItem}
              className="btn btn-secondary"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <FiPlus size={16} />
              Add Product
            </button>
          </div>

          <div style={{ marginBottom: '2rem' }}>
            {formData.order_items && formData.order_items.length > 0 ? (
              formData.order_items.map((item, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem', padding: '1rem', background: 'var(--gray-50)', borderRadius: '0.5rem' }}>
                <div style={{ flex: 3 }}>
                  <label className="form-label" style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    Product <span style={{ color: 'var(--error)' }}>*</span>
                  </label>
                  <select
                    value={item.product_id}
                    onChange={(e) => handleOrderItemChange(index, 'product_id', e.target.value)}
                    className="select"
                    required
                  >
                    <option value="">Select Product</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.product_name} - ${product.selling_price} ({product.unit_type})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ flex: 1 }}>
                  <label className="form-label" style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    Quantity <span style={{ color: 'var(--error)' }}>*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => handleOrderItemChange(index, 'quantity', parseInt(e.target.value) || 1)}
                    className="input"
                    required
                  />
                </div>

                <div style={{ flex: 1 }}>
                  <label className="form-label" style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    Unit Price
                  </label>
                  <div style={{ padding: '0.75rem', background: 'white', border: '1px solid var(--gray-200)', borderRadius: '0.375rem', fontSize: '0.875rem' }}>
                    ${products.find(p => p.id.toString() === item.product_id)?.selling_price || '0.00'}
                  </div>
                </div>

                <div style={{ flex: 1 }}>
                  <label className="form-label" style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    Total
                  </label>
                  <div style={{ padding: '0.75rem', background: 'white', border: '1px solid var(--gray-200)', borderRadius: '0.375rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--success)' }}>
                    ${item.product_id && item.quantity ?
                      ((products.find(p => p.id.toString() === item.product_id)?.selling_price || 0) * item.quantity).toFixed(2) :
                      '0.00'
                    }
                  </div>
                </div>

                {formData.order_items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeOrderItem(index)}
                    className="btn btn-danger"
                    style={{ padding: '0.5rem', minWidth: 'auto' }}
                    title="Remove item"
                  >
                    <FiTrash2 size={16} />
                  </button>
                )}
                </div>
              ))
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-500)', background: 'var(--gray-50)', borderRadius: '0.5rem' }}>
                No order items found. Add a product to get started.
              </div>
            )}
          </div>

          {/* Order Total */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '2rem', padding: '1.5rem', background: 'var(--gray-50)', borderRadius: '0.5rem' }}>
            <div style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--gray-700)' }}>
              Order Total:
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--success)' }}>
              ${calculateTotal().toFixed(2)}
            </div>
          </div>
        </div>

        {/* File Attachments */}
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-800)', marginBottom: '1.5rem', borderBottom: '2px solid var(--gray-100)', paddingBottom: '1rem' }}>
            File Attachments
          </div>

          {/* File Upload */}
          <div style={{ marginBottom: '2rem' }}>
            <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>
              Upload Files
            </label>
            <input
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.zip,.rar"
              onChange={handleFileSelect}
              className="input"
              style={{ marginBottom: '1rem' }}
            />
            <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
              Supported formats: PDF, DOC, DOCX, JPG, PNG, GIF, ZIP, RAR (Max 10MB each)
            </div>
          </div>

          {/* Existing Files (Edit Mode) */}
          {isEditing && existingFiles.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--gray-800)', marginBottom: '1rem' }}>
                Existing Files
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {existingFiles.map((file) => {
                  const FileIcon = getFileIcon(file.file_type)
                  return (
                    <div
                      key={file.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.75rem',
                        border: '1px solid var(--gray-200)',
                        borderRadius: '0.5rem',
                        background: 'var(--gray-50)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <FileIcon size={20} color="var(--gray-600)" />
                        <div>
                          <div style={{ fontWeight: 500, color: 'var(--gray-800)' }}>
                            {file.original_name}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                            {formatFileSize(file.file_size)}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          onClick={() => downloadFile(file)}
                          style={{
                            padding: '0.25rem',
                            background: 'var(--primary-50)',
                            border: '1px solid var(--primary-200)',
                            borderRadius: '0.25rem',
                            cursor: 'pointer',
                          }}
                          title="Download file"
                        >
                          <FiDownload size={14} color="var(--primary-600)" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeExistingFile(file.id, file.original_name)}
                          style={{
                            padding: '0.25rem',
                            background: 'var(--error-50)',
                            border: '1px solid var(--error-200)',
                            borderRadius: '0.25rem',
                            cursor: 'pointer',
                          }}
                          title="Delete file"
                        >
                          <FiTrash2 size={14} color="var(--error-600)" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Uploaded Files Preview */}
          {uploadedFiles.length > 0 && (
            <div>
              <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--gray-800)', marginBottom: '1rem' }}>
                Files to Upload ({uploadedFiles.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {uploadedFiles.map((file, index) => {
                  const FileIcon = getFileIcon(file.name.split('.').pop())
                  return (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.75rem',
                        border: '1px solid var(--gray-200)',
                        borderRadius: '0.5rem',
                        background: 'var(--gray-50)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <FileIcon size={20} color="var(--gray-600)" />
                        <div>
                          <div style={{ fontWeight: 500, color: 'var(--gray-800)' }}>
                            {file.name}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                            {formatFileSize(file.size)}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeUploadedFile(index)}
                        style={{
                          padding: '0.25rem',
                          background: 'var(--error-50)',
                          border: '1px solid var(--error-200)',
                          borderRadius: '0.25rem',
                          cursor: 'pointer',
                        }}
                        title="Remove file"
                      >
                        <FiTrash2 size={14} color="var(--error-600)" />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Form Actions */}
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="btn btn-secondary"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <FiX size={16} />
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <FiSave size={16} />
              {isSaving ? 'Saving...' : (isEditing ? 'Update Order' : 'Create Order')}
            </button>
          </div>
        </div>
      </form>

      <AddModal
        isOpen={isAddCustomerOpen}
        onClose={() => setIsAddCustomerOpen(false)}
        onSave={handleAddCustomer}
        title="Add New Customer"
        itemName="Customer"
        isLoading={isAddingCustomer}
        fields={[
          { name: 'customer_name', label: 'Customer Name', type: 'text', placeholder: 'Enter customer name', required: true },
          { name: 'email', label: 'Email Address', type: 'email', placeholder: 'Enter email address', required: true },
          { name: 'phone', label: 'Phone Number', type: 'text', placeholder: 'Enter phone number', required: false },
          { name: 'address', label: 'Address', type: 'textarea', placeholder: 'Enter full address', required: false, rows: 3 },
          { name: 'tax_number', label: 'Tax Number', type: 'text', placeholder: 'Enter tax number', required: false },
          { name: 'city', label: 'City', type: 'text', placeholder: 'Enter city', required: false },
          { name: 'customer_type', label: 'Customer Type', type: 'select', required: true, options: [{ value: 'individual', label: 'Individual' }, { value: 'business', label: 'Business' }], defaultValue: 'individual' },
          { name: 'vip', label: 'VIP Customer', type: 'checkbox', required: false, defaultValue: false },
          { name: 'status', label: 'Status', type: 'select', required: true, options: [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }], defaultValue: 'active' },
        ]}
      />
    </div>
  )
}

export default OrderForm