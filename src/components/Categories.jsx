import { useState, useEffect, useRef } from 'react'
import { BASE_API_URL } from '../constants/api'
import {
  FiTag,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiEye,
  FiSearch,
  FiMoreVertical,
  FiGrid,
  FiList,
} from 'react-icons/fi'
import { useAuth } from '../contexts/AuthContext'
import ConfirmDeleteModal from './ConfirmDeleteModal'
import EditModal from './EditModal'
import AddModal from './AddModal'

function Categories() {
  const { getAuthHeaders } = useAuth()
  const [categories, setCategories] = useState([])
  const [filteredCategories, setFilteredCategories] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'list'
  const [isLoading, setIsLoading] = useState(true)

  // Modal states
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false)
  const [isEditCategoryOpen, setIsEditCategoryOpen] = useState(false)
  const [isDeleteCategoryOpen, setIsDeleteCategoryOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [categoryToDelete, setCategoryToDelete] = useState(null)

  // Loading states for modals
  const [isAddingCategory, setIsAddingCategory] = useState(false)
  const [isEditingCategory, setIsEditingCategory] = useState(false)

  const menuRef = useRef(null)

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    let filtered = categories
    if (searchTerm) {
      filtered = filtered.filter(category =>
        category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        category.description?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    if (filterStatus && filterStatus !== 'all') {
      const isActive = filterStatus === 'active'
      filtered = filtered.filter(category => category.is_active === isActive)
    }
    setFilteredCategories(filtered)
  }, [categories, searchTerm, filterStatus])

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        // Close any open menus
      }
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${BASE_API_URL}/api/categories`, {
        headers: {
          ...getAuthHeaders(),
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch categories')
      }

      const result = await response.json()

      if (result.success) {
        setCategories(result.data)
        setFilteredCategories(result.data)
      } else {
        console.error('Failed to fetch categories:', result.message)
        setCategories([])
        setFilteredCategories([])
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
      setCategories([])
      setFilteredCategories([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddCategory = async (formData) => {
    setIsAddingCategory(true)

    try {
      const response = await fetch(`${BASE_API_URL}/api/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          color: formData.color,
          sort_order: parseInt(formData.sort_order) || 0,
          is_active: formData.status === 'active',
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to create category')
      }

      const result = await response.json()

      if (result.success) {
        await fetchCategories()
        setIsAddCategoryOpen(false)
      } else {
        console.error('Failed to create category:', result.message)
        alert('Failed to create category: ' + result.message)
      }
    } catch (error) {
      console.error('Error creating category:', error)
      alert('Error creating category: ' + error.message)
    } finally {
      setIsAddingCategory(false)
    }
  }

  const handleEditCategory = async (formData) => {
    if (!selectedCategory) return

    setIsEditingCategory(true)

    try {
      const response = await fetch(`${BASE_API_URL}/api/categories/${selectedCategory.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          color: formData.color,
          sort_order: parseInt(formData.sort_order) || selectedCategory.sort_order,
          is_active: formData.status === 'active',
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to update category')
      }

      const result = await response.json()

      if (result.success) {
        await fetchCategories()
        setIsEditCategoryOpen(false)
        setSelectedCategory(null)
      } else {
        console.error('Failed to update category:', result.message)
        alert('Failed to update category: ' + result.message)
      }
    } catch (error) {
      console.error('Error updating category:', error)
      alert('Error updating category: ' + error.message)
    } finally {
      setIsEditingCategory(false)
    }
  }

  const handleDeleteCategoryConfirm = async () => {
    if (!categoryToDelete) return

    try {
      const response = await fetch(`${BASE_API_URL}/api/categories/${categoryToDelete.id}`, {
        method: 'DELETE',
        headers: {
          ...getAuthHeaders(),
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to delete category')
      }

      const result = await response.json()

      if (result.success) {
        await fetchCategories()
        setIsDeleteCategoryOpen(false)
        setCategoryToDelete(null)
      } else {
        console.error('Failed to delete category:', result.message)
        alert('Failed to delete category: ' + result.message)
      }
    } catch (error) {
      console.error('Error deleting category:', error)
      alert('Error deleting category: ' + error.message)
    }
  }

  const categoryStats = [
    { title: 'Total Categories', value: categories.length, change: '+2', icon: FiTag, color: 'var(--accent-purple)', bg: 'rgba(139, 92, 246, 0.1)' },
    { title: 'Active Categories', value: categories.filter(c => c.is_active).length, change: '+1', icon: FiEye, color: 'var(--success)', bg: 'rgba(16, 185, 129, 0.1)' },
    { title: 'Inactive Categories', value: categories.filter(c => !c.is_active).length, change: '0', icon: FiTrash2, color: 'var(--error)', bg: 'rgba(239, 68, 68, 0.1)' },
  ]

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div className="grid-3">
          {[...Array(3)].map((_, i) => (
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
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 80, width: '100%', borderRadius: '0.5rem' }} />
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
            <div style={{ fontSize: '1.875rem', fontWeight: 900, color: 'var(--gray-800)', marginBottom: '0.5rem' }}>Category Management 🏷️</div>
            <div style={{ fontSize: '1.125rem', color: 'var(--gray-600)', fontWeight: 500, maxWidth: 600 }}>Organize your products with custom categories and labels.</div>
          </div>
          <div style={{ width: 64, height: 64, background: 'var(--gradient-secondary)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-lg)' }}>
            <FiTag size={32} color="white" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          {categoryStats.map((stat) => (
            <span key={stat.title} style={{ background: stat.bg, color: stat.color, padding: '0.5rem 1rem', borderRadius: 9999, fontSize: '0.875rem', fontWeight: 600, border: `1px solid ${stat.color}33` }}>
              {stat.title}: {stat.value}
            </span>
          ))}
        </div>
      </div>

      <div className="grid-3">
        {categoryStats.map((stat) => (
          <div key={stat.title} className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ padding: '0.75rem', background: stat.bg, borderRadius: '0.5rem', color: stat.color }}>
                <stat.icon size={24} />
              </div>
              <span style={{ color: stat.change.startsWith('+') ? 'var(--success)' : stat.change === '0' ? 'var(--gray-500)' : 'var(--error)', fontSize: '0.875rem', fontWeight: 600 }}>{stat.change}</span>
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
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-800)', marginBottom: '0.25rem' }}>All Categories</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', fontWeight: 500 }}>Manage your product categories and organization</div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <div style={{ display: 'flex', border: '1px solid var(--gray-200)', borderRadius: '0.5rem', overflow: 'hidden' }}>
                <button
                  onClick={() => setViewMode('grid')}
                  style={{
                    padding: '0.5rem 0.75rem',
                    background: viewMode === 'grid' ? 'var(--primary-600)' : 'white',
                    color: viewMode === 'grid' ? 'white' : 'var(--gray-600)',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                  }}
                >
                  <FiGrid size={16} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  style={{
                    padding: '0.5rem 0.75rem',
                    background: viewMode === 'list' ? 'var(--primary-600)' : 'white',
                    color: viewMode === 'list' ? 'white' : 'var(--gray-600)',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                  }}
                >
                  <FiList size={16} />
                </button>
              </div>
              <button
                className="btn btn-primary"
                onClick={() => setIsAddCategoryOpen(true)}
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
                Add Category
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 400, flex: 1, minWidth: 200 }}>
              <input
                type="search"
                placeholder="Search categories by name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input"
              />
            </div>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="select" style={{ width: 200 }}>
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {viewMode === 'grid' ? (
          <div style={{ padding: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
            {filteredCategories.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center' }}>
                <FiTag size={48} color="var(--gray-300)" />
                <div style={{ fontSize: '1.125rem', color: 'var(--gray-500)', marginTop: '1rem', fontWeight: 500 }}>No categories found</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--gray-400)', marginTop: '0.5rem' }}>
                  Try adjusting your search or filter criteria, or create a new category.
                </div>
              </div>
            ) : (
              filteredCategories.map((category) => (
                <div
                  key={category.id}
                  style={{
                    padding: '1.5rem',
                    border: '1px solid var(--gray-200)',
                    borderRadius: '0.75rem',
                    background: 'white',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.boxShadow = 'var(--shadow-md)'
                    e.target.style.borderColor = 'var(--gray-300)'
                    e.target.style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.boxShadow = 'var(--shadow-sm)'
                    e.target.style.borderColor = 'var(--gray-200)'
                    e.target.style.transform = 'translateY(0)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <div
                      style={{
                        width: '3rem',
                        height: '3rem',
                        background: category.color || '#3b82f6',
                        borderRadius: '0.5rem',
                        border: '2px solid white',
                        boxShadow: 'var(--shadow-sm)',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ position: 'relative' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          // Handle menu toggle
                        }}
                        style={{
                          padding: '0.375rem',
                          background: 'var(--gray-50)',
                          border: '1px solid var(--gray-200)',
                          borderRadius: '0.375rem',
                          color: 'var(--gray-600)',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'var(--gray-100)'
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'var(--gray-50)'
                        }}
                      >
                        <FiMoreVertical size={14} />
                      </button>
                    </div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--gray-800)', marginBottom: '0.5rem' }}>
                      {category.name}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)', lineHeight: 1.4 }}>
                      {category.description || 'No description provided'}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      background: category.is_active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      color: category.is_active ? 'var(--success)' : 'var(--error)',
                      borderRadius: '9999px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                    }}>
                      {category.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedCategory(category)
                          setIsEditCategoryOpen(true)
                        }}
                        style={{
                          padding: '0.375rem',
                          background: 'var(--warning-50)',
                          border: '1px solid var(--warning-200)',
                          borderRadius: '0.375rem',
                          color: 'var(--warning-700)',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'var(--warning-100)'
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'var(--warning-50)'
                        }}
                        title="Edit Category"
                      >
                        <FiEdit size={14} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setCategoryToDelete(category)
                          setIsDeleteCategoryOpen(true)
                        }}
                        style={{
                          padding: '0.375rem',
                          background: 'var(--error-50)',
                          border: '1px solid var(--error-200)',
                          borderRadius: '0.375rem',
                          color: 'var(--error-700)',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'var(--error-100)'
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'var(--error-50)'
                        }}
                        title="Delete Category"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ paddingLeft: '1.5rem' }}>Category</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Sort Order</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category.id}>
                    <td style={{ paddingLeft: '1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div
                          style={{
                            width: '2.5rem',
                            height: '2.5rem',
                            background: category.color || '#3b82f6',
                            borderRadius: '0.5rem',
                            border: '2px solid white',
                            boxShadow: 'var(--shadow-sm)',
                            flexShrink: 0,
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>{category.name}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{
                        fontSize: '0.875rem',
                        color: 'var(--gray-600)',
                        maxWidth: '300px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {category.description || 'No description'}
                      </div>
                    </td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          background: category.is_active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                          color: category.is_active ? 'var(--success)' : 'var(--error)',
                          border: `1px solid ${category.is_active ? 'var(--success)' : 'var(--error)'}33`
                        }}
                      >
                        {category.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.875rem', color: 'var(--gray-600)' }}>
                        {category.sort_order || 0}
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
                            color: 'var(--warning-600)',
                            background: 'transparent',
                            border: 'none',
                            borderRight: '1px solid var(--gray-200)',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            whiteSpace: 'nowrap',
                          }}
                          onClick={() => {
                            setSelectedCategory(category)
                            setIsEditCategoryOpen(true)
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.background = 'var(--warning-50)'
                            e.target.style.color = 'var(--warning-700)'
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = 'transparent'
                            e.target.style.color = 'var(--warning-600)'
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
                            setCategoryToDelete(category)
                            setIsDeleteCategoryOpen(true)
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
        )}

        {filteredCategories.length === 0 && viewMode === 'list' && (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <FiTag size={48} color="var(--gray-300)" />
            <div style={{ fontSize: '1.125rem', color: 'var(--gray-500)', marginTop: '1rem', fontWeight: 500 }}>No categories found</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--gray-400)', marginTop: '0.5rem' }}>
              Try adjusting your search or filter criteria, or create a new category.
            </div>
          </div>
        )}
      </div>

      {/* Global Modal Components */}
      <AddModal
        isOpen={isAddCategoryOpen}
        onClose={() => setIsAddCategoryOpen(false)}
        onSave={handleAddCategory}
        title="Add New Category"
        itemName="Category"
        isLoading={isAddingCategory}
        fields={[
          {
            name: 'name',
            label: 'Category Name',
            type: 'text',
            placeholder: 'Enter category name',
            required: true,
          },
          {
            name: 'description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'Enter category description',
            required: false,
            rows: 3,
          },
          {
            name: 'color',
            label: 'Color',
            type: 'color',
            required: false,
          },
          {
            name: 'sort_order',
            label: 'Sort Order',
            type: 'number',
            placeholder: '0',
            required: false,
            min: 0,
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
        isOpen={isEditCategoryOpen}
        onClose={() => setIsEditCategoryOpen(false)}
        onSave={handleEditCategory}
        title="Edit Category"
        itemName="Category"
        isLoading={isEditingCategory}
        initialData={selectedCategory ? {
          name: selectedCategory.name,
          description: selectedCategory.description || '',
          color: selectedCategory.color || '#3b82f6',
          sort_order: selectedCategory.sort_order?.toString() || '0',
          status: selectedCategory.is_active ? 'active' : 'inactive',
        } : {}}
        fields={[
          {
            name: 'name',
            label: 'Category Name',
            type: 'text',
            placeholder: 'Enter category name',
            required: true,
          },
          {
            name: 'description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'Enter category description',
            required: false,
            rows: 3,
          },
          {
            name: 'color',
            label: 'Color',
            type: 'color',
            required: false,
          },
          {
            name: 'sort_order',
            label: 'Sort Order',
            type: 'number',
            placeholder: '0',
            required: false,
            min: 0,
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
        isOpen={isDeleteCategoryOpen}
        onClose={() => setIsDeleteCategoryOpen(false)}
        onConfirm={handleDeleteCategoryConfirm}
        itemName={categoryToDelete?.name}
        itemType="Category"
      />
    </div>
  )
}

export default Categories