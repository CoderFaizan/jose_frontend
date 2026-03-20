import { useState, useEffect } from 'react'
import { BASE_API_URL } from '../constants/api'
import {
  FiPackage,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiEye,
  FiSearch,
  FiImage,
} from 'react-icons/fi'
import { useAuth } from '../contexts/AuthContext'
import ConfirmDeleteModal from './ConfirmDeleteModal'
import EditModal from './EditModal'
import AddModal from './AddModal'

function Products() {
  const { getAuthHeaders } = useAuth()
  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [isLoading, setIsLoading] = useState(true)

  // Modal states
  const [isAddProductOpen, setIsAddProductOpen] = useState(false)
  const [isEditProductOpen, setIsEditProductOpen] = useState(false)
  const [isDeleteProductOpen, setIsDeleteProductOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [productToDelete, setProductToDelete] = useState(null)

  // Loading states for modals
  const [isAddingProduct, setIsAddingProduct] = useState(false)
  const [isEditingProduct, setIsEditingProduct] = useState(false)

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    let filtered = products
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.product_name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    if (filterStatus && filterStatus !== 'all') {
      filtered = filtered.filter(product => product.status === filterStatus)
    }
    setFilteredProducts(filtered)
  }, [products, searchTerm, filterStatus])

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${BASE_API_URL}/api/products`, {
        headers: {
          ...getAuthHeaders(),
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch products')
      }

      const result = await response.json()

      if (result.success) {
        setProducts(result.data.data || [])
        setFilteredProducts(result.data.data || [])
      } else {
        console.error('Failed to fetch products:', result.message)
        setProducts([])
        setFilteredProducts([])
      }
    } catch (error) {
      console.error('Error fetching products:', error)
      setProducts([])
      setFilteredProducts([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddProduct = async (formData) => {
    setIsAddingProduct(true)

    try {
      const submitData = new FormData()

      // Add all form fields
      Object.keys(formData).forEach(key => {
        if (key === 'images') {
          // Handle file uploads
          if (formData.images && formData.images.length > 0) {
            formData.images.forEach((file, index) => {
              submitData.append(`images[${index}]`, file)
            })
          }
        } else if (Array.isArray(formData[key])) {
          // Handle arrays (sizes, colors)
          formData[key].forEach((item, index) => {
            submitData.append(`${key}[${index}]`, item)
          })
        } else {
          submitData.append(key, formData[key])
        }
      })

      const response = await fetch(`${BASE_API_URL}/api/products`, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
        },
        body: submitData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to create product')
      }

      const result = await response.json()

      if (result.success) {
        await fetchProducts()
        setIsAddProductOpen(false)
      } else {
        console.error('Failed to create product:', result.message)
        alert('Failed to create product: ' + result.message)
      }
    } catch (error) {
      console.error('Error creating product:', error)
      alert('Error creating product: ' + error.message)
    } finally {
      setIsAddingProduct(false)
    }
  }

  const handleEditProduct = async (formData) => {
    if (!selectedProduct) return

    setIsEditingProduct(true)

    try {
      const submitData = new FormData()

      // Add all form fields
      Object.keys(formData).forEach(key => {
        if (key === 'images') {
          // Handle new file uploads
          if (formData.images && formData.images.length > 0) {
            formData.images.forEach((file, index) => {
              submitData.append(`images[${index}]`, file)
            })
          }
        } else if (Array.isArray(formData[key])) {
          // Handle arrays (sizes, colors)
          formData[key].forEach((item, index) => {
            submitData.append(`${key}[${index}]`, item)
          })
        } else {
          submitData.append(key, formData[key])
        }
      })

      const response = await fetch(`${BASE_API_URL}/api/products/${selectedProduct.id}`, {
        method: 'PUT',
        headers: {
          ...getAuthHeaders(),
        },
        body: submitData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to update product')
      }

      const result = await response.json()

      if (result.success) {
        await fetchProducts()
        setIsEditProductOpen(false)
        setSelectedProduct(null)
      } else {
        console.error('Failed to update product:', result.message)
        alert('Failed to update product: ' + result.message)
      }
    } catch (error) {
      console.error('Error updating product:', error)
      alert('Error updating product: ' + error.message)
    } finally {
      setIsEditingProduct(false)
    }
  }

  const handleDeleteProductConfirm = async () => {
    if (!productToDelete) return

    try {
      const response = await fetch(`${BASE_API_URL}/api/products/${productToDelete.id}`, {
        method: 'DELETE',
        headers: {
          ...getAuthHeaders(),
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to delete product')
      }

      const result = await response.json()

      if (result.success) {
        await fetchProducts()
        setIsDeleteProductOpen(false)
        setProductToDelete(null)
      } else {
        console.error('Failed to delete product:', result.message)
        alert('Failed to delete product: ' + result.message)
      }
    } catch (error) {
      console.error('Error deleting product:', error)
      alert('Error deleting product: ' + error.message)
    }
  }

  const productStats = [
    { title: 'Total Products', value: products.length, change: '+3', icon: FiPackage, color: 'var(--primary-500)', bg: 'rgba(59, 130, 246, 0.1)' },
    { title: 'Active Products', value: products.filter(p => p.status === 'active').length, change: '+2', icon: FiEye, color: 'var(--success)', bg: 'rgba(16, 185, 129, 0.1)' },
    { title: 'Draft Products', value: products.filter(p => p.status === 'draft').length, change: '+1', icon: FiEdit, color: 'var(--warning)', bg: 'rgba(245, 158, 11, 0.1)' },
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
            <div style={{ fontSize: '1.875rem', fontWeight: 900, color: 'var(--gray-800)', marginBottom: '0.5rem' }}>Product Management 📦</div>
            <div style={{ fontSize: '1.125rem', color: 'var(--gray-600)', fontWeight: 500, maxWidth: 600 }}>Manage your product catalog, pricing, and inventory from this central dashboard.</div>
          </div>
          <div style={{ width: 64, height: 64, background: 'var(--gradient-secondary)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-lg)' }}>
            <FiPackage size={32} color="white" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          {productStats.map((stat) => (
            <span key={stat.title} style={{ background: stat.bg, color: stat.color, padding: '0.5rem 1rem', borderRadius: 9999, fontSize: '0.875rem', fontWeight: 600, border: `1px solid ${stat.color}33` }}>
              {stat.title}: {stat.value}
            </span>
          ))}
        </div>
      </div>

      <div className="grid-4">
        {productStats.map((stat) => (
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
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-800)', marginBottom: '0.25rem' }}>All Products</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', fontWeight: 500 }}>Manage your product inventory and details</div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => setIsAddProductOpen(true)}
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
              Add Product
            </button>
          </div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 400, flex: 1, minWidth: 200 }}>
              <input
                type="search"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input"
              />
            </div>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="select" style={{ width: 200 }}>
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ paddingLeft: '1.5rem' }}>Product</th>
                <th>Pricing</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td style={{ paddingLeft: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{
                        width: '3rem',
                        height: '3rem',
                        background: 'var(--gray-100)',
                        borderRadius: '0.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden'
                      }}>
                        {product.images && product.images.length > 0 ? (
                          <img
                            src={`${BASE_API_URL}/storage/${product.images[0]}`}
                            alt={product.product_name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => {
                              e.target.style.display = 'none'
                              e.target.nextElementSibling.style.display = 'flex'
                            }}
                          />
                        ) : null}
                        <FiImage size={16} color="var(--gray-400)" style={{ display: product.images && product.images.length > 0 ? 'none' : 'block' }} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>{product.product_name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{product.unit_type}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                        Base: <strong>${product.base_price}</strong>
                      </div>
                      {product.discount_percentage > 0 && (
                        <div style={{ fontSize: '0.875rem', color: 'var(--error-600)' }}>
                          -{product.discount_percentage}% off
                        </div>
                      )}
                      <div style={{ fontSize: '0.875rem', color: 'var(--success-600)' }}>
                        Sell: <strong>${product.selling_price}</strong>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span
                      className="badge"
                      style={{
                        background: product.status === 'active' ? 'rgba(16, 185, 129, 0.1)' :
                                   product.status === 'inactive' ? 'rgba(239, 68, 68, 0.1)' :
                                   'rgba(245, 158, 11, 0.1)',
                        color: product.status === 'active' ? 'var(--success)' :
                               product.status === 'inactive' ? 'var(--error)' :
                               'var(--warning)',
                        border: `1px solid ${product.status === 'active' ? 'var(--success)' :
                                             product.status === 'inactive' ? 'var(--error)' :
                                             'var(--warning)'}33`
                      }}
                    >
                      {product.status}
                    </span>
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
                        onClick={() => {
                          setSelectedProduct(product)
                          setIsEditProductOpen(true)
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
                          setProductToDelete(product)
                          setIsDeleteProductOpen(true)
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
              ))}
            </tbody>
          </table>
        </div>

        {filteredProducts.length === 0 && (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <FiPackage size={48} color="var(--gray-300)" />
            <div style={{ fontSize: '1.125rem', color: 'var(--gray-500)', marginTop: '1rem', fontWeight: 500 }}>No products found</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--gray-400)', marginTop: '0.5rem' }}>
              Try adjusting your search or filter criteria
            </div>
          </div>
        )}
      </div>

      <AddModal
        isOpen={isAddProductOpen}
        onClose={() => setIsAddProductOpen(false)}
        onSave={handleAddProduct}
        title="Add New Product"
        itemName="Product"
        isLoading={isAddingProduct}
        fields={[
          {
            name: 'product_name',
            label: 'Product Name',
            type: 'text',
            placeholder: 'Enter product name',
            required: true,
          },
          {
            name: 'base_price',
            label: 'Base Price ($)',
            type: 'number',
            step: '0.01',
            placeholder: '0.00',
            required: true,
          },
          {
            name: 'discount_percentage',
            label: 'Discount %',
            type: 'number',
            step: '0.1',
            min: '0',
            max: '100',
            placeholder: '0',
            required: false,
          },
          {
            name: 'selling_price',
            label: 'Selling Price ($)',
            type: 'number',
            step: '0.01',
            placeholder: '0.00',
            required: true,
          },
          {
            name: 'unit_type',
            label: 'Unit Type',
            type: 'select',
            required: true,
            options: [
              { value: 'piece', label: 'Piece' },
              { value: 'box', label: 'Box' },
              { value: 'pack', label: 'Pack' },
              { value: 'set', label: 'Set' },
              { value: 'kg', label: 'Kilogram' },
              { value: 'liter', label: 'Liter' },
            ],
          },
          {
            name: 'status',
            label: 'Status',
            type: 'select',
            required: true,
            options: [
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: 'draft', label: 'Draft' },
            ],
          },
          {
            name: 'description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'Enter product description',
            required: false,
            rows: 3,
          },
        ]}
      />

      <EditModal
        isOpen={isEditProductOpen}
        onClose={() => setIsEditProductOpen(false)}
        onSave={handleEditProduct}
        title="Edit Product"
        itemName="Product"
        isLoading={isEditingProduct}
        initialData={selectedProduct ? {
          product_name: selectedProduct.product_name,
          base_price: selectedProduct.base_price.toString(),
          discount_percentage: selectedProduct.discount_percentage.toString(),
          selling_price: selectedProduct.selling_price.toString(),
          unit_type: selectedProduct.unit_type,
          status: selectedProduct.status,
          description: selectedProduct.description || '',
        } : {}}
        fields={[
          {
            name: 'product_name',
            label: 'Product Name',
            type: 'text',
            placeholder: 'Enter product name',
            required: true,
          },
          {
            name: 'base_price',
            label: 'Base Price ($)',
            type: 'number',
            step: '0.01',
            placeholder: '0.00',
            required: true,
          },
          {
            name: 'discount_percentage',
            label: 'Discount %',
            type: 'number',
            step: '0.1',
            min: '0',
            max: '100',
            placeholder: '0',
            required: false,
          },
          {
            name: 'selling_price',
            label: 'Selling Price ($)',
            type: 'number',
            step: '0.01',
            placeholder: '0.00',
            required: true,
          },
          {
            name: 'unit_type',
            label: 'Unit Type',
            type: 'select',
            required: true,
            options: [
              { value: 'piece', label: 'Piece' },
              { value: 'box', label: 'Box' },
              { value: 'pack', label: 'Pack' },
              { value: 'set', label: 'Set' },
              { value: 'kg', label: 'Kilogram' },
              { value: 'liter', label: 'Liter' },
            ],
          },
          {
            name: 'status',
            label: 'Status',
            type: 'select',
            required: true,
            options: [
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: 'draft', label: 'Draft' },
            ],
          },
          {
            name: 'description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'Enter product description',
            required: false,
            rows: 3,
          },
        ]}
      />

      <ConfirmDeleteModal
        isOpen={isDeleteProductOpen}
        onClose={() => setIsDeleteProductOpen(false)}
        onConfirm={handleDeleteProductConfirm}
        itemName={productToDelete?.product_name}
        itemType="Product"
      />
    </div>
  )
}

export default Products