import { useState, useRef, useEffect } from 'react'
import {
  FiMenu,
  FiBell,
  FiChevronDown,
  FiUser,
  FiSettings,
  FiLogOut,
  FiUsers,
  FiShoppingCart,
  FiTrendingUp,
} from 'react-icons/fi'
import { useAuth } from '../contexts/AuthContext'

function getInitials(name) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

function Header({ onMenuClick }) {
  const { user, logout } = useAuth()
  const [notifOpen, setNotifOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const notifRef = useRef(null)
  const userRef = useRef(null)

  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false)
      if (userRef.current && !userRef.current.contains(e.target)) setUserMenuOpen(false)
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  return (
    <header
      style={{
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.8)',
        padding: '1.25rem 2rem',
        position: 'sticky',
        top: 0,
        zIndex: 5,
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={onMenuClick}
            className="btn-ghost menu-btn"
            style={{ display: 'flex', padding: '0.5rem' }}
            aria-label="Open menu"
          >
            <FiMenu size={24} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="dropdown" ref={notifRef}>
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="btn-ghost"
              style={{ position: 'relative', padding: '0.5rem' }}
              aria-label="Notifications"
            >
              <FiBell size={20} />
              <span
                style={{
                  position: 'absolute',
                  top: -4,
                  right: -4,
                  background: 'var(--error)',
                  color: 'white',
                  borderRadius: '50%',
                  width: 20,
                  height: 20,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                3
              </span>
            </button>
            {notifOpen && (
              <div className="dropdown-menu" style={{ minWidth: 320 }}>
                <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--gray-100)' }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--gray-800)' }}>Notifications</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', fontWeight: 500 }}>You have 3 unread notifications</div>
                </div>
                {[
                  { icon: FiUsers, title: 'New user registered', desc: 'John Smith joined your platform', time: '2 minutes ago', color: 'var(--primary-500)' },
                  { icon: FiShoppingCart, title: 'Order completed', desc: 'Order #1234 has been fulfilled', time: '5 minutes ago', color: 'var(--accent-emerald)' },
                  { icon: FiTrendingUp, title: 'System maintenance', desc: 'Scheduled maintenance in 2 hours', time: '1 hour ago', color: 'var(--primary-500)' },
                ].map((n, i) => (
                  <button key={i} className="dropdown-item" style={{ margin: '0.25rem' }}>
                    <div style={{ width: 32, height: 32, background: 'var(--gradient-primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <n.icon size={14} color="white" />
                    </div>
                    <div style={{ flex: 1, textAlign: 'left' }}>
                      <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{n.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>{n.desc}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: '0.25rem' }}>{n.time}</div>
                    </div>
                  </button>
                ))}
                <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid var(--gray-100)', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--primary-600)', fontWeight: 600, cursor: 'pointer' }}>View all notifications →</span>
                </div>
              </div>
            )}
          </div>

          <div className="dropdown" ref={userRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.5rem',
                borderRadius: '1rem',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
              }}
            >
              <div className="avatar avatar-sm">{getInitials(user?.name || 'User')}</div>
              <div style={{ textAlign: 'left' }} className="user-name-wrap">
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-800)' }}>{user?.name || 'User'}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', fontWeight: 500 }}>{user?.role === 'admin' ? 'Admin' : 'Staff'}</div>
              </div>
              <FiChevronDown size={20} />
            </button>
            {userMenuOpen && (
              <div className="dropdown-menu">
                <button className="dropdown-item">
                  <FiUser size={18} /> Profile
                </button>
                <button className="dropdown-item">
                  <FiSettings size={18} /> Settings
                </button>
                <hr style={{ border: 'none', borderTop: '1px solid var(--gray-100)', margin: '0.25rem 0' }} />
                <button
                  className="dropdown-item"
                  style={{ color: 'var(--error)' }}
                  onClick={logout}
                >
                  <FiLogOut size={18} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
