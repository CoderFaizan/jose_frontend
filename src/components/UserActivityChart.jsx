import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const data = [
  { day: 'Mon', active: 120, new: 45 },
  { day: 'Tue', active: 132, new: 52 },
  { day: 'Wed', active: 101, new: 38 },
  { day: 'Thu', active: 134, new: 48 },
  { day: 'Fri', active: 90, new: 35 },
  { day: 'Sat', active: 230, new: 75 },
  { day: 'Sun', active: 210, new: 68 },
]

function UserActivityChart() {
  return (
    <div className="card" style={{ padding: '2rem', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, background: 'var(--gradient-secondary)', borderRadius: '1.5rem 1.5rem 0 0' }} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-800)', marginBottom: '0.25rem' }}>User Activity</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', fontWeight: 500 }}>Weekly user engagement metrics</div>
        </div>
        <div style={{ width: 48, height: 48, background: 'var(--gradient-secondary)', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 24, height: 24, background: 'white', borderRadius: 4, opacity: 0.8 }} />
        </div>
      </div>
      <div style={{ height: 320 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <defs>
              <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent-purple)" stopOpacity={0.9} />
                <stop offset="95%" stopColor="var(--accent-purple)" stopOpacity={0.6} />
              </linearGradient>
              <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent-pink)" stopOpacity={0.9} />
                <stop offset="95%" stopColor="var(--accent-pink)" stopOpacity={0.6} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 4" stroke="var(--gray-200)" opacity={0.5} horizontal vertical={false} />
            <XAxis dataKey="day" stroke="var(--gray-500)" fontSize={12} axisLine={false} tickLine={false} />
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
            <Bar dataKey="active" fill="url(#colorActive)" radius={[8, 8, 0, 0]} name="Active Users" />
            <Bar dataKey="new" fill="url(#colorNew)" radius={[8, 8, 0, 0]} name="New Users" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <span style={{ fontSize: '0.875rem', color: 'var(--gray-600)', fontWeight: 500 }}>Daily active and new users (This week)</span>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: 12, height: 12, background: 'var(--accent-purple)', borderRadius: '50%' }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--gray-600)', fontWeight: 500 }}>Active</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: 12, height: 12, background: 'var(--accent-pink)', borderRadius: '50%' }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--gray-600)', fontWeight: 500 }}>New</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserActivityChart
