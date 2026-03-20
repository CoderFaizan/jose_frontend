import { useState, useEffect, useRef } from 'react'
import { BASE_API_URL } from '../constants/api'
import {
  FiUsers,
  FiUserPlus,
  FiSearch,
  FiMoreVertical,
  FiEdit,
  FiTrash2,
  FiEye,
  FiMail,
  FiPhone,
  FiCalendar,
  FiMapPin,
  FiActivity,
  FiUserCheck,
  FiUserX,
} from 'react-icons/fi'
import { useAuth } from '../contexts/AuthContext'
import ConfirmDeleteModal from './ConfirmDeleteModal'
import EditModal from './EditModal'
import AddModal from './AddModal'

const mockUsers = [
  { id: 1, name: 'John Smith', email: 'john@example.com', phone: '+1 (555) 123-4567', role: 'Admin', status: 'active', avatar: null, joinDate: '2024-01-15', lastLogin: '2024-03-01', location: 'New York, USA' },
  { id: 2, name: 'Sarah Johnson', email: 'sarah@example.com', phone: '+1 (555) 234-5678', role: 'User', status: 'active', avatar: null, joinDate: '2024-02-20', lastLogin: '2024-02-28', location: 'San Francisco, USA' },
  { id: 3, name: 'Mike Davis', email: 'mike@example.com', phone: '+1 (555) 345-6789', role: 'Manager', status: 'inactive', avatar: null, joinDate: '2023-12-10', lastLogin: '2024-02-15', location: 'Chicago, USA' },
  { id: 4, name: 'Emma Wilson', email: 'emma@example.com', phone: '+1 (555) 456-7890', role: 'User', status: 'active', avatar: null, joinDate: '2024-01-30', lastLogin: '2024-02-29', location: 'Austin, USA' },
  { id: 5, name: 'David Brown', email: 'david@example.com', phone: '+1 (555) 567-8901', role: 'User', status: 'pending', avatar: null, joinDate: '2024-03-01', lastLogin: null, location: 'Seattle, USA' },
]

function getInitials(name) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

function getStatusColor(status) {
  switch (status) {
    case 'active': return 'var(--success)'
    case 'inactive': return 'var(--error)'
    case 'pending': return 'var(--warning)'
    default: return 'var(--gray-500)'
  }
}

function getStatusBg(status) {
  switch (status) {
    case 'active': return 'rgba(16, 185, 129, 0.1)'
    case 'inactive': return 'rgba(239, 68, 68, 0.1)'
    case 'pending': return 'rgba(245, 158, 11, 0.1)'
    default: return 'var(--gray-100)'
  }
}

function getRoleColor(role) {
  switch (role) {
    case 'Admin': return 'var(--accent-purple)'
    case 'Manager': return 'var(--primary-600)'
    case 'User': return 'var(--gray-600)'
    default: return 'var(--gray-500)'
  }
}

function UserPage() {
  const { getAuthHeaders } = useAuth()
  const [users, setUsers] = useState([])
  const [filteredUsers, setFilteredUsers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState(null)
  const [menuOpen, setMenuOpen] = useState(null)

  // Modal states
  const [isAddUserOpen, setIsAddUserOpen] = useState(false)
  const [isEditUserOpen, setIsEditUserOpen] = useState(false)
  const [isViewUserOpen, setIsViewUserOpen] = useState(false)
  const [isDeleteUserOpen, setIsDeleteUserOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState(null)

  // Loading states for modals
  const [isAddingUser, setIsAddingUser] = useState(false)
  const [isEditingUser, setIsEditingUser] = useState(false)
  const menuRef = useRef(null)

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${BASE_API_URL}/api/users`, {
        headers: {
          ...getAuthHeaders(),
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch users')
      }

      const result = await response.json()

      if (result.success) {
        setUsers(result.data.data)
        setFilteredUsers(result.data.data)
      } else {
        console.error('Failed to fetch users:', result.message)
        setUsers([])
        setFilteredUsers([])
      }
    } catch (error) {
      console.error('Error fetching users:', error)
      setUsers([])
      setFilteredUsers([])
    }
  }

  useEffect(() => {
    fetchUsers().then(() => setIsLoading(false))
  }, [])

  useEffect(() => {
    let filtered = users
    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    if (filterRole && filterRole !== 'all') filtered = filtered.filter(user => user.role === filterRole)
    if (filterStatus && filterStatus !== 'all') filtered = filtered.filter(user => user.status === filterStatus)
    setFilteredUsers(filtered)
  }, [users, searchTerm, filterRole, filterStatus])

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(null)
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  const handleViewUser = (user) => {
    setSelectedUser(user)
    setIsViewUserOpen(true)
    setMenuOpen(null)
  }

  const handleDeleteUser = (userId) => {
    setUsers(users.filter(user => user.id !== userId))
    setMenuOpen(null)
  }

  const handleAddUser = async (formData) => {
    setIsAddingUser(true)

    try {
      const response = await fetch(`${BASE_API_URL}/api/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          status: formData.status,
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to create user')
      }

      const result = await response.json()

      if (result.success) {
        // Refresh users list
        await fetchUsers()
        setIsAddUserOpen(false)
      } else {
        console.error('Failed to create user:', result.message)
        alert('Failed to create user: ' + result.message)
      }
    } catch (error) {
      console.error('Error creating user:', error)
      alert('Error creating user: ' + error.message)
    } finally {
      setIsAddingUser(false)
    }
  }

  const handleEditUser = async (formData) => {
    if (!selectedUser) return

    setIsEditingUser(true)

    try {
      const updateData = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        status: formData.status,
      }

      // Only include password if provided
      if (formData.password && formData.password.trim() !== '') {
        updateData.password = formData.password
      }

      const response = await fetch(`${BASE_API_URL}/api/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(updateData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to update user')
      }

      const result = await response.json()

      if (result.success) {
        // Refresh users list
        await fetchUsers()
        setIsEditUserOpen(false)
        setSelectedUser(null)
      } else {
        console.error('Failed to update user:', result.message)
        alert('Failed to update user: ' + result.message)
      }
    } catch (error) {
      console.error('Error updating user:', error)
      alert('Error updating user: ' + error.message)
    } finally {
      setIsEditingUser(false)
    }
  }

  const handleDeleteUserConfirm = async () => {
    if (!userToDelete) return

    try {
      const response = await fetch(`${BASE_API_URL}/api/users/${userToDelete.id}`, {
        method: 'DELETE',
        headers: {
          ...getAuthHeaders(),
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to delete user')
      }

      const result = await response.json()

      if (result.success) {
        // Refresh users list
        await fetchUsers()
        setIsDeleteUserOpen(false)
        setUserToDelete(null)
      } else {
        console.error('Failed to delete user:', result.message)
        alert('Failed to delete user: ' + result.message)
      }
    } catch (error) {
      console.error('Error deleting user:', error)
      alert('Error deleting user: ' + error.message)
    }
  }

  const userStats = [
    { title: 'Total Users', value: users.length, change: '+12%', icon: FiUsers, color: 'var(--primary-500)', bg: 'rgba(14, 165, 233, 0.1)' },
    { title: 'Active Users', value: users.filter(u => u.status === 'active').length, change: '+8%', icon: FiUserCheck, color: 'var(--success)', bg: 'rgba(16, 185, 129, 0.1)' },
    { title: 'Inactive Users', value: users.filter(u => u.status === 'inactive').length, change: '-2%', icon: FiUserX, color: 'var(--error)', bg: 'rgba(239, 68, 68, 0.1)' },
    { title: 'Pending Users', value: users.filter(u => u.status === 'pending').length, change: '+15%', icon: FiActivity, color: 'var(--warning)', bg: 'rgba(245, 158, 11, 0.1)' },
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
            {[...Array(5)].map((_, i) => (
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
        {userStats.map((stat) => (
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
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-800)', marginBottom: '0.25rem' }}>All Users</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', fontWeight: 500 }}>Manage and monitor user accounts</div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => setIsAddUserOpen(true)}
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
              <FiUserPlus size={18} />
              Add User
            </button>
          </div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 400, flex: 1, minWidth: 200 }}>
              <input
                type="search"
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input"
              />
            </div>
            <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="select" style={{ width: 200 }}>
              <option value="all">All Roles</option>
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
              <option value="User">User</option>
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="select" style={{ width: 200 }}>
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ paddingLeft: '1.5rem' }}>User</th>
                <th>Role</th>
                <th style={{ display: 'none' }} className="lg-cell">Last Login</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td style={{ paddingLeft: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="avatar">{getInitials(user.name)}</div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>{user.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{user.email}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', display: 'none' }} className="md-cell">{user.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge" style={{ background: getRoleColor(user.role) + '20', color: getRoleColor(user.role) }}>{user.role}</span>
                  </td>
                  <td style={{ display: 'none' }} className="lg-cell">{user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}</td>
                  <td>
                    <span className="badge" style={{ background: getStatusBg(user.status), color: getStatusColor(user.status), border: `1px solid ${getStatusColor(user.status)}33` }}>{user.status}</span>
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
                        onClick={() => handleViewUser(user)}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'var(--primary-50)'
                          e.target.style.color = 'var(--primary-700)'
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent'
                          e.target.style.color = 'var(--primary-600)'
                        }}
                      >
                        View
                      </button>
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
                          setSelectedUser(user)
                          setIsEditUserOpen(true)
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
                          setUserToDelete(user)
                          setIsDeleteUserOpen(true)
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

        {filteredUsers.length === 0 && (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <FiUsers size={48} color="var(--gray-300)" />
            <div style={{ fontSize: '1.125rem', color: 'var(--gray-500)', marginTop: '1rem', fontWeight: 500 }}>No users found matching your criteria</div>
          </div>
        )}
      </div>

      {/* Global Modal Components */}
      <AddModal
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        onSave={handleAddUser}
        title="Add New User"
        itemName="User"
        isLoading={isAddingUser}
        fields={[
          {
            name: 'name',
            label: 'Full Name',
            type: 'text',
            placeholder: 'Enter full name',
            required: true,
          },
          {
            name: 'email',
            label: 'Email',
            type: 'email',
            placeholder: 'Enter email address',
            required: true,
          },
          {
            name: 'password',
            label: 'Password',
            type: 'password',
            placeholder: 'Enter password (min 8 characters)',
            required: true,
          },
          {
            name: 'role',
            label: 'Role',
            type: 'select',
            required: true,
            options: [
              { value: 'staff', label: 'Staff' },
              { value: 'admin', label: 'Admin' },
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
            ],
          },
        ]}
      />

      <EditModal
        isOpen={isEditUserOpen}
        onClose={() => setIsEditUserOpen(false)}
        onSave={handleEditUser}
        title="Edit User"
        itemName="User"
        isLoading={isEditingUser}
        initialData={selectedUser ? {
          name: selectedUser.name,
          email: selectedUser.email,
          role: selectedUser.role,
          status: selectedUser.status,
        } : {}}
        fields={[
          {
            name: 'name',
            label: 'Full Name',
            type: 'text',
            placeholder: 'Enter full name',
            required: true,
          },
          {
            name: 'email',
            label: 'Email',
            type: 'email',
            placeholder: 'Enter email address',
            required: true,
          },
          {
            name: 'password',
            label: 'Password',
            type: 'password',
            placeholder: 'Leave blank to keep current password',
            required: false,
          },
          {
            name: 'role',
            label: 'Role',
            type: 'select',
            required: true,
            options: [
              { value: 'staff', label: 'Staff' },
              { value: 'admin', label: 'Admin' },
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
            ],
          },
        ]}
      />

      <ConfirmDeleteModal
        isOpen={isDeleteUserOpen}
        onClose={() => setIsDeleteUserOpen(false)}
        onConfirm={handleDeleteUserConfirm}
        itemName={userToDelete?.name}
        itemType="User"
      />
    </div>
  )
}

export default UserPage
