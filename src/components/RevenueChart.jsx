import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const data = [
  { month: 'Jan', revenue: 4000, target: 3500 },
  { month: 'Feb', revenue: 3000, target: 3200 },
  { month: 'Mar', revenue: 5000, target: 3800 },
  { month: 'Apr', revenue: 4500, target: 4200 },
  { month: 'May', revenue: 6000, target: 4800 },
  { month: 'Jun', revenue: 5500, target: 5200 },
  { month: 'Jul', revenue: 7000, target: 5800 },
  { month: 'Aug', revenue: 6500, target: 6200 },
  { month: 'Sep', revenue: 8000, target: 6800 },
  { month: 'Oct', revenue: 7500, target: 7200 },
  { month: 'Nov', revenue: 9000, target: 7800 },
  { month: 'Dec', revenue: 8500, target: 8200 },
]

function RevenueChart() {
  return (
    <div className="card" style={{ padding: '2rem', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, background: 'var(--gradient-primary)', borderRadius: '1.5rem 1.5rem 0 0' }} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-800)', marginBottom: '0.25rem' }}>Revenue Overview</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', fontWeight: 500 }}>Monthly performance tracking</div>
        </div>
        <div style={{ width: 48, height: 48, background: 'var(--gradient-primary)', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 24, height: 24, background: 'white', borderRadius: 4, opacity: 0.8 }} />
        </div>
      </div>
      <div style={{ height: 320, position: 'relative' }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--primary-400)" stopOpacity={0.9} />
                <stop offset="95%" stopColor="var(--primary-600)" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent-orange)" stopOpacity={0.9} />
                <stop offset="95%" stopColor="var(--accent-orange)" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 4" stroke="var(--gray-200)" opacity={0.5} horizontal vertical={false} />
            <XAxis dataKey="month" stroke="var(--gray-500)" fontSize={12} axisLine={false} tickLine={false} />
            <YAxis stroke="var(--gray-500)" fontSize={12} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid rgba(255, 255, 255, 0.8)',
                borderRadius: 12,
                boxShadow: 'var(--shadow-xl)',
                fontSize: 14,
              }}
            />
            <Area type="monotone" dataKey="revenue" stroke="var(--primary-500)" fill="url(#colorRevenue)" strokeWidth={3} />
            <Area type="monotone" dataKey="target" stroke="var(--accent-orange)" fill="url(#colorTarget)" strokeWidth={3} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <span style={{ fontSize: '0.875rem', color: 'var(--gray-600)', fontWeight: 500 }}>Revenue vs Target (Last 12 months)</span>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: 12, height: 12, background: 'var(--primary-500)', borderRadius: '50%' }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--gray-600)', fontWeight: 500 }}>Revenue</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: 12, height: 12, background: 'var(--accent-orange)', borderRadius: '50%' }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--gray-600)', fontWeight: 500 }}>Target</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RevenueChart
