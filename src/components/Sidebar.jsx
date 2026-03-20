import { Link, useLocation } from 'react-router-dom'
import {
  FiHome,
  FiUsers,
  FiBarChart2,
  FiSettings,
  FiShoppingCart,
  FiTrendingUp,
  FiFileText,
  FiMail,
  FiTrello,
  FiLayers,
  FiPackage,
  FiTag,
  FiClipboard,
} from 'react-icons/fi'

const menuItems = [
  { icon: FiHome, label: 'Dashboard', path: '/dashboard' },
  { icon: FiUsers, label: 'Users', path: '/users' },
  { icon: FiTag, label: 'Categories', path: '/categories' },
  { icon: FiPackage, label: 'Products', path: '/products' },
  { icon: FiUsers, label: 'Customers', path: '/customers' },
  { icon: FiClipboard, label: 'Orders', path: '/orders' },
  { icon: FiTrello, label: 'Kanban', path: '/kanban' },
  { icon: FiLayers, label: 'Production Stages', path: '/production-stages' },
]

function Sidebar({ onClose, inDrawer }) {
  const location = useLocation()

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true
    return location.pathname === path
  }

  return (
    <aside
      style={{
        width: inDrawer ? '100%' : 280,
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRight: inDrawer ? 'none' : '1px solid rgba(255, 255, 255, 0.8)',
        height: inDrawer ? 'auto' : '100vh',
        position: inDrawer ? 'relative' : 'fixed',
        left: inDrawer ? undefined : 0,
        top: inDrawer ? undefined : 0,
        zIndex: 10,
        boxShadow: inDrawer ? 'none' : 'var(--shadow-2xl)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '2rem',
          borderBottom: '1px solid var(--gray-100)',
          background: 'var(--gradient-primary)',
          color: 'white',
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '1rem',
            marginRight: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(255, 255, 255, 0.3)',
          }}
        >
          <span style={{ fontSize: '1.25rem', fontWeight: 900 }}>A</span>
        </div>
        <div>
          <div style={{ fontSize: '1.25rem', fontWeight: 900 }}>AdminPro</div>
        </div>
      </div>


      <nav style={{ padding: '1rem', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {menuItems.map((item) => {
          const active = isActive(item.path)
          return (
            <Link key={item.path} to={item.path} style={{ textDecoration: 'none' }} onClick={onClose}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0.875rem 1rem',
                  borderRadius: '0.75rem',
                  cursor: 'pointer',
                  background: active ? 'var(--gradient-primary)' : 'transparent',
                  color: active ? 'white' : 'var(--gray-700)',
                  fontWeight: active ? 700 : 600,
                  fontSize: '0.875rem',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  border: '1px solid transparent',
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = 'var(--gray-50)'
                    e.currentTarget.style.color = 'var(--gray-900)'
                    e.currentTarget.style.borderColor = 'var(--gray-200)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = 'transparent'
                    e.currentTarget.style.color = 'var(--gray-700)'
                    e.currentTarget.style.borderColor = 'transparent'
                  }
                }}
              >
                <item.icon style={{ marginRight: '0.875rem', fontSize: 18, flexShrink: 0 }} />
                <span style={{ flex: 1 }}>{item.label}</span>
              </div>
            </Link>
          )
        })}
      </nav>

    </aside>
  )
}

export default Sidebar
