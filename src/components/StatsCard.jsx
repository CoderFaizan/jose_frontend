import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi'

const iconColors = {
  FiUsers: 'linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%)',
  FiShoppingCart: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  FiCreditCard: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
  FiTrendingUp: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
}

function StatsCard({ title, stat, icon: Icon, change, changeType, index = 0, progress = null }) {
  const iconBg = iconColors[Icon?.name] || 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)'

  return (
    <div
      className="card"
      style={{
        padding: '1.5rem',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: iconBg, borderRadius: '1.5rem 1.5rem 0 0' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div
          style={{
            padding: '1rem',
            background: iconBg,
            borderRadius: '1rem',
            color: 'white',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <Icon size={28} />
        </div>
        <div
          style={{
            background: changeType === 'increase' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            color: changeType === 'increase' ? 'var(--success)' : 'var(--error)',
            padding: '0.25rem 0.75rem',
            borderRadius: 9999,
            fontSize: '0.875rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
          }}
        >
          {changeType === 'increase' ? <FiTrendingUp size={16} /> : <FiTrendingDown size={16} />}
          {change}
        </div>
      </div>
      <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '0.5rem', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.025em' }}>{title}</div>
      <div style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--gray-800)', lineHeight: 1.2 }}>{stat}</div>
      {progress && (
        <div style={{ marginTop: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--gray-500)', fontWeight: 500 }}>Progress</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--gray-600)', fontWeight: 600 }}>{progress}%</span>
          </div>
          <div style={{ width: '100%', height: 6, background: 'var(--gray-100)', borderRadius: 9999, overflow: 'hidden' }}>
            <div style={{ height: '100%', background: iconBg, borderRadius: 9999, width: `${progress}%`, transition: 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1)' }} />
          </div>
        </div>
      )}
    </div>
  )
}

export default StatsCard
