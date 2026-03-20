import { useState, useEffect } from 'react'
import { FiUsers, FiShoppingCart, FiCreditCard, FiTrendingUp } from 'react-icons/fi'
import StatsCard from './StatsCard'
import RevenueChart from './RevenueChart'
import UserActivityChart from './UserActivityChart'
import RecentOrders from './RecentOrders'
import SkeletonLoader from './SkeletonLoader'
import { BASE_API_URL } from '../constants/api'
import { useAuth } from '../contexts/AuthContext'

function formatNumber(num) {
  return new Intl.NumberFormat().format(num)
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount)
}

function DashboardContent() {
  const { getAuthHeaders } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalOrders: 0,
        totalRevenue: 0,
        ordersPerCustomer: '0',
    orders: [],
  })

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const headers = getAuthHeaders()
        const [ordersRes, customersRes] = await Promise.all([
          fetch(`${BASE_API_URL}/api/orders`, { headers }),
          fetch(`${BASE_API_URL}/api/customers`, { headers }),
        ])

        if (!ordersRes.ok || !customersRes.ok) throw new Error('Failed to fetch data')

        const ordersData = await ordersRes.json()
        const customersData = await customersRes.json()

        const orders = ordersData?.success ? ordersData.data?.orders || [] : []
        const customers = customersData?.success ? customersData.data?.customers || [] : []

        const totalOrders = orders.length
        const totalCustomers = customers.length
        const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0)
        const ordersPerCustomer = totalCustomers > 0
          ? (totalOrders / totalCustomers).toFixed(2)
          : '0'

        setStats({
          totalCustomers,
          totalOrders,
          totalRevenue,
          ordersPerCustomer,
          orders,
        })
      } catch (err) {
        console.error('Dashboard fetch error:', err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchDashboardData()
  }, [getAuthHeaders])

  if (isLoading) return <SkeletonLoader />

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      <div
        className="card"
        style={{
          padding: '2rem',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'var(--gradient-primary)', borderRadius: '1.5rem 1.5rem 0 0' }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>
            <div style={{ fontSize: '1.875rem', fontWeight: 900, color: 'var(--gray-800)', marginBottom: '0.5rem' }}>Welcome back, John! 👋</div>
            <div style={{ fontSize: '1.125rem', color: 'var(--gray-600)', fontWeight: 500, maxWidth: 600 }}>Here's what's happening with your business today. All systems are running smoothly.</div>
          </div>
          <div style={{ width: 64, height: 64, background: 'var(--gradient-primary)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ width: 32, height: 32, background: 'white', borderRadius: '0.5rem', opacity: 0.9 }} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          <span style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', padding: '0.5rem 1rem', borderRadius: 9999, fontSize: '0.875rem', fontWeight: 600, border: '1px solid rgba(16, 185, 129, 0.2)' }}>✓ All Systems Operational</span>
          <span style={{ background: 'var(--primary-50)', color: 'var(--primary-700)', padding: '0.5rem 1rem', borderRadius: 9999, fontSize: '0.875rem', fontWeight: 600, border: '1px solid var(--primary-200)' }}>📈 23% Revenue Growth</span>
          <span style={{ background: 'rgba(139, 92, 246, 0.1)', color: 'var(--accent-purple)', padding: '0.5rem 1rem', borderRadius: 9999, fontSize: '0.875rem', fontWeight: 600, border: '1px solid rgba(139, 92, 246, 0.2)' }}>👥 127 New Users Today</span>
        </div>
      </div>

      <div className="grid-4">
        <StatsCard title="Total Customers" stat={formatNumber(stats.totalCustomers)} icon={FiUsers} change="—" changeType="increase" index={0} progress={75} />
        <StatsCard title="Total Orders" stat={formatNumber(stats.totalOrders)} icon={FiShoppingCart} change="—" changeType="increase" index={1} progress={85} />
        <StatsCard title="Revenue" stat={formatCurrency(stats.totalRevenue)} icon={FiCreditCard} change="—" changeType="increase" index={2} progress={92} />
        <StatsCard title="Orders per Customer" stat={stats.ordersPerCustomer} icon={FiTrendingUp} change="—" changeType="increase" index={3} progress={65} />
      </div>

      <div className="grid-2">
        <RevenueChart />
        <UserActivityChart />
      </div>

      <RecentOrders orders={stats.orders} />
    </div>
  )
}

export default DashboardContent
