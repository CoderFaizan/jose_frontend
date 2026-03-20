import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import DashboardContent from './components/DashboardContent'
import UserPage from './components/UserPage'
import Categories from './components/Categories'
import KanbanBoard from './components/KanbanBoard'
import ProductionStages from './components/ProductionStages'
import Products from './components/Products'
import Customers from './components/Customers'
import Orders from './components/Orders'
import OrderForm from './components/OrderForm'
import Login from './components/Login'

function AppContent() {
  const { isAuthenticated, isLoading, login } = useAuth()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024)

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--gray-50)'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid var(--gray-200)',
          borderTop: '4px solid var(--primary-600)',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }} />
      </div>
    )
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <Login onLogin={login} />
  }

  // Show dashboard if authenticated
  return (
    <div
      className="app-layout"
      style={{
        minHeight: '100vh',
        background: `
          radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.08) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.08) 0%, transparent 50%),
          radial-gradient(circle at 40% 40%, rgba(120, 219, 255, 0.08) 0%, transparent 50%),
          var(--gray-50)
        `,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex' }}>
        {!isMobile && <Sidebar />}

        {isMobile && (
          <>
            <div
              className={`drawer ${drawerOpen ? 'open' : ''}`}
              style={{ borderRadius: '0 1.5rem 1.5rem 0' }}
            >
              <div
                style={{
                  background: 'var(--gradient-primary)',
                  color: 'white',
                  padding: '1.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontWeight: 800, fontSize: '1.125rem' }}>Admin Dashboard</span>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="btn-ghost"
                  style={{ color: 'white', padding: '0.5rem' }}
                  aria-label="Close menu"
                >
                  ✕
                </button>
              </div>
              <div style={{ padding: 0 }}>
                <Sidebar onClose={() => setDrawerOpen(false)} inDrawer />
              </div>
            </div>
            {drawerOpen && (
              <div
                style={{
                  position: 'fixed',
                  inset: 0,
                  background: 'rgba(0, 0, 0, 0.5)',
                  backdropFilter: 'blur(8px)',
                  zIndex: 30,
                }}
                onClick={() => setDrawerOpen(false)}
                aria-hidden="true"
              />
            )}
          </>
        )}

        <div style={{ flex: 1, marginLeft: isMobile ? 0 : 280 }}>
          <Header onMenuClick={() => setDrawerOpen(true)} />
          <div style={{ padding: '1rem 1.5rem 2rem', maxWidth: 1400, margin: '0 auto' }}>
            <Routes>
              <Route path="/" element={<DashboardContent />} />
              <Route path="/dashboard" element={<DashboardContent />} />
              <Route path="/users" element={<UserPage />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/products" element={<Products />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/orders/new" element={<OrderForm />} />
              <Route path="/orders/:id/edit" element={<OrderForm />} />
              <Route path="/kanban" element={<KanbanBoard />} />
              <Route path="/production-stages" element={<ProductionStages />} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </AuthProvider>
  )
}

export default App
