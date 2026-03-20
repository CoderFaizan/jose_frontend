import { useState, useEffect } from 'react'
import { BASE_API_URL } from '../constants/api'
import {
  FiUsers,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiMail,
  FiPhone,
  FiMapPin,
  FiSearch,
  FiUser,
  FiBriefcase,
} from 'react-icons/fi'
import { useAuth } from '../contexts/AuthContext'
import ConfirmDeleteModal from './ConfirmDeleteModal'
import EditModal from './EditModal'
import AddModal from './AddModal'

function Customers() {
  const { getAuthHeaders } = useAuth()
  const [customers, setCustomers] = useState([])
  const [filteredCustomers, setFilteredCustomers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [isLoading, setIsLoading] = useState(true)

  // Modal states
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false)
  const [isEditCustomerOpen, setIsEditCustomerOpen] = useState(false)
  const [isDeleteCustomerOpen, setIsDeleteCustomerOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [customerToDelete, setCustomerToDelete] = useState(null)

  // Loading states for modals
  const [isAddingCustomer, setIsAddingCustomer] = useState(false)
  const [isEditingCustomer, setIsEditingCustomer] = useState(false)

  useEffect(() => {
    fetchCustomers()
  }, [])

  useEffect(() => {
    let filtered = customers
    if (searchTerm) {
      filtered = filtered.filter(customer =>
        customer.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (customer.city && customer.city.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }
    if (filterType && filterType !== 'all') {
      filtered = filtered.filter(customer => customer.customer_type === filterType)
    }
    if (filterStatus && filterStatus !== 'all') {
      filtered = filtered.filter(customer => customer.status === filterStatus)
    }
    setFilteredCustomers(filtered)
  }, [customers, searchTerm, filterType, filterStatus])

  const fetchCustomers = async () => {
    try {
      const response = await fetch(`${BASE_API_URL}/api/customers`, {
        headers: {
          ...getAuthHeaders(),
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch customers')
      }

      const result = await response.json()

      if (result.success) {
        setCustomers(result.data.customers || [])
        setFilteredCustomers(result.data.customers || [])
      } else {
        console.error('Failed to fetch customers:', result.message)
        setCustomers([])
        setFilteredCustomers([])
      }
    } catch (error) {
      console.error('Error fetching customers:', error)
      setCustomers([])
      setFilteredCustomers([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddCustomer = async (formData) => {
    setIsAddingCustomer(true)

    try {
      const response = await fetch(`${BASE_API_URL}/api/customers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to create customer')
      }

      const result = await response.json()

      if (result.success) {
        await fetchCustomers()
        setIsAddCustomerOpen(false)
      } else {
        console.error('Failed to create customer:', result.message)
        alert('Failed to create customer: ' + result.message)
      }
    } catch (error) {
      console.error('Error creating customer:', error)
      alert('Error creating customer: ' + error.message)
    } finally {
      setIsAddingCustomer(false)
    }
  }

  const handleEditCustomer = async (formData) => {
    if (!selectedCustomer) return

    setIsEditingCustomer(true)

    try {
      const response = await fetch(`${BASE_API_URL}/api/customers/${selectedCustomer.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to update customer')
      }

      const result = await response.json()

      if (result.success) {
        await fetchCustomers()
        setIsEditCustomerOpen(false)
        setSelectedCustomer(null)
      } else {
        console.error('Failed to update customer:', result.message)
        alert('Failed to update customer: ' + result.message)
      }
    } catch (error) {
      console.error('Error updating customer:', error)
      alert('Error updating customer: ' + error.message)
    } finally {
      setIsEditingCustomer(false)
    }
  }

  const handleToggleVip = async (customer) => {
    try {
      const response = await fetch(`${BASE_API_URL}/api/customers/${customer.id}/toggle-vip`, {
        method: 'PATCH',
        headers: {
          ...getAuthHeaders(),
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to toggle VIP status')
      }

      const result = await response.json()

      if (result.success) {
        await fetchCustomers()
      } else {
        console.error('Failed to toggle VIP status:', result.message)
        alert('Failed to toggle VIP status: ' + result.message)
      }
    } catch (error) {
      console.error('Error toggling VIP status:', error)
      alert('Error toggling VIP status: ' + error.message)
    }
  }

  const handleDeleteCustomerConfirm = async () => {
    if (!customerToDelete) return

    try {
      const response = await fetch(`${BASE_API_URL}/api/customers/${customerToDelete.id}`, {
        method: 'DELETE',
        headers: {
          ...getAuthHeaders(),
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to delete customer')
      }

      const result = await response.json()

      if (result.success) {
        await fetchCustomers()
        setIsDeleteCustomerOpen(false)
        setCustomerToDelete(null)
      } else {
        console.error('Failed to delete customer:', result.message)
        alert('Failed to delete customer: ' + result.message)
      }
    } catch (error) {
      console.error('Error deleting customer:', error)
      alert('Error deleting customer: ' + error.message)
    }
  }

  const customerStats = [
    { title: 'Total Customers', value: customers.length, change: '+2', icon: FiUsers, color: 'var(--primary-500)', bg: 'rgba(59, 130, 246, 0.1)' },
    { title: 'VIP Customers', value: customers.filter(c => c.vip).length, change: '+0', icon: FiUser, color: 'var(--warning)', bg: 'rgba(245, 158, 11, 0.1)' },
    { title: 'Individual Customers', value: customers.filter(c => c.customer_type === 'individual').length, change: '+1', icon: FiUser, color: 'var(--success)', bg: 'rgba(16, 185, 129, 0.1)' },
    { title: 'Business Customers', value: customers.filter(c => c.customer_type === 'business').length, change: '+1', icon: FiBriefcase, color: 'var(--warning)', bg: 'rgba(245, 158, 11, 0.1)' },
    { title: 'Active Customers', value: customers.filter(c => c.status === 'active').length, change: '+2', icon: FiUsers, color: 'var(--info)', bg: 'rgba(59, 130, 246, 0.1)' },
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
      <div className="grid-4">
        {customerStats.map((stat) => (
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
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-800)', marginBottom: '0.25rem' }}>All Customers</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', fontWeight: 500 }}>Manage your customer database and contact information</div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => setIsAddCustomerOpen(true)}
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
              Add Customer
            </button>
          </div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 400, flex: 1, minWidth: 200 }}>
              <input
                type="search"
                placeholder="Search customers by name, email, or city..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input"
              />
            </div>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="select" style={{ width: 180 }}>
              <option value="all">All Types</option>
              <option value="individual">Individual</option>
              <option value="business">Business</option>
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="select" style={{ width: 150 }}>
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ paddingLeft: '1.5rem' }}>Customer</th>
                <th>Contact</th>
                <th>Location</th>
                <th>Type</th>
                <th>VIP</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td style={{ paddingLeft: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{
                        width: '3rem',
                        height: '3rem',
                        background: customer.customer_type === 'business' ? 'var(--warning)' : 'var(--primary-500)',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '1.125rem'
                      }}>
                        {customer.customer_name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>{customer.customer_name}</div>
                        {customer.tax_number && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>Tax: {customer.tax_number}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                        <FiMail size={14} />
                        {customer.email}
                      </div>
                      {customer.phone && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                          <FiPhone size={14} />
                          {customer.phone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FiMapPin size={14} color="var(--gray-400)" />
                      <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                        {customer.city || 'N/A'}
                      </div>
                    </div>
                    {customer.address && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: '0.25rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {customer.address}
                      </div>
                    )}
                  </td>
                  <td>
                    <span
                      className="badge"
                      style={{
                        background: customer.customer_type === 'business' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                        color: customer.customer_type === 'business' ? 'var(--warning)' : 'var(--primary-500)',
                        border: `1px solid ${customer.customer_type === 'business' ? 'var(--warning)' : 'var(--primary-500)'}33`
                      }}
                    >
                      {customer.customer_type === 'business' ? 'Business' : 'Individual'}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => handleToggleVip(customer)}
                      className={`badge ${customer.vip ? 'badge-warning' : 'badge-secondary'}`}
                      style={{
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        background: customer.vip ? 'rgba(245, 158, 11, 0.1)' : 'rgba(156, 163, 175, 0.1)',
                        color: customer.vip ? 'var(--warning)' : 'var(--gray-600)',
                        border: `1px solid ${customer.vip ? 'var(--warning)' : 'var(--gray-400)'}33`,
                        padding: '0.25rem 0.75rem',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.transform = 'scale(1.05)'
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.transform = 'scale(1)'
                      }}
                    >
                      {customer.vip ? '⭐ VIP' : 'Regular'}
                    </button>
                  </td>
                  <td>
                    <span
                      className="badge"
                      style={{
                        background: customer.status === 'active' ? 'rgba(16, 185, 129, 0.1)' :
                                   'rgba(239, 68, 68, 0.1)',
                        color: customer.status === 'active' ? 'var(--success)' :
                               'var(--error)',
                        border: `1px solid ${customer.status === 'active' ? 'var(--success)' :
                                             'var(--error)'}33`
                      }}
                    >
                      {customer.status}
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
                          setSelectedCustomer(customer)
                          setIsEditCustomerOpen(true)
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
                          setCustomerToDelete(customer)
                          setIsDeleteCustomerOpen(true)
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

        {filteredCustomers.length === 0 && (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <FiUsers size={48} color="var(--gray-300)" />
            <div style={{ fontSize: '1.125rem', color: 'var(--gray-500)', marginTop: '1rem', fontWeight: 500 }}>No customers found</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--gray-400)', marginTop: '0.5rem' }}>
              Try adjusting your search or filter criteria
            </div>
          </div>
        )}
      </div>

      <AddModal
        isOpen={isAddCustomerOpen}
        onClose={() => setIsAddCustomerOpen(false)}
        onSave={handleAddCustomer}
        title="Add New Customer"
        itemName="Customer"
        isLoading={isAddingCustomer}
        fields={[
          {
            name: 'customer_name',
            label: 'Customer Name',
            type: 'text',
            placeholder: 'Enter customer name',
            required: true,
          },
          {
            name: 'email',
            label: 'Email Address',
            type: 'email',
            placeholder: 'Enter email address',
            required: true,
          },
          {
            name: 'phone',
            label: 'Phone Number',
            type: 'text',
            placeholder: 'Enter phone number',
            required: false,
          },
          {
            name: 'address',
            label: 'Address',
            type: 'textarea',
            placeholder: 'Enter full address',
            required: false,
            rows: 3,
          },
          {
            name: 'tax_number',
            label: 'Tax Number',
            type: 'text',
            placeholder: 'Enter tax number',
            required: false,
          },
          {
            name: 'city',
            label: 'City',
            type: 'text',
            placeholder: 'Enter city',
            required: false,
          },
          {
            name: 'customer_type',
            label: 'Customer Type',
            type: 'select',
            required: true,
            options: [
              { value: 'individual', label: 'Individual' },
              { value: 'business', label: 'Business' },
            ],
          },
          {
            name: 'vip',
            label: 'VIP Customer',
            type: 'checkbox',
            required: false,
          },
          {
            name: 'status',
            label: 'Status',
            type: 'select',
            required: true,
            options: [
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ],
          },
        ]}
      />

      <EditModal
        isOpen={isEditCustomerOpen}
        onClose={() => setIsEditCustomerOpen(false)}
        onSave={handleEditCustomer}
        title="Edit Customer"
        itemName="Customer"
        isLoading={isEditingCustomer}
        initialData={selectedCustomer ? {
          customer_name: selectedCustomer.customer_name,
          email: selectedCustomer.email,
          phone: selectedCustomer.phone || '',
          address: selectedCustomer.address || '',
          tax_number: selectedCustomer.tax_number || '',
          city: selectedCustomer.city || '',
          customer_type: selectedCustomer.customer_type,
          vip: selectedCustomer.vip || false,
          status: selectedCustomer.status,
        } : {}}
        fields={[
          {
            name: 'customer_name',
            label: 'Customer Name',
            type: 'text',
            placeholder: 'Enter customer name',
            required: true,
          },
          {
            name: 'email',
            label: 'Email Address',
            type: 'email',
            placeholder: 'Enter email address',
            required: true,
          },
          {
            name: 'phone',
            label: 'Phone Number',
            type: 'text',
            placeholder: 'Enter phone number',
            required: false,
          },
          {
            name: 'address',
            label: 'Address',
            type: 'textarea',
            placeholder: 'Enter full address',
            required: false,
            rows: 3,
          },
          {
            name: 'tax_number',
            label: 'Tax Number',
            type: 'text',
            placeholder: 'Enter tax number',
            required: false,
          },
          {
            name: 'city',
            label: 'City',
            type: 'text',
            placeholder: 'Enter city',
            required: false,
          },
          {
            name: 'customer_type',
            label: 'Customer Type',
            type: 'select',
            required: true,
            options: [
              { value: 'individual', label: 'Individual' },
              { value: 'business', label: 'Business' },
            ],
          },
          {
            name: 'vip',
            label: 'VIP Customer',
            type: 'checkbox',
            required: false,
          },
          {
            name: 'status',
            label: 'Status',
            type: 'select',
            required: true,
            options: [
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ],
          },
        ]}
      />

      <ConfirmDeleteModal
        isOpen={isDeleteCustomerOpen}
        onClose={() => setIsDeleteCustomerOpen(false)}
        onConfirm={handleDeleteCustomerConfirm}
        itemName={customerToDelete?.customer_name}
        itemType="Customer"
      />
    </div>
  )
}

export default Customers