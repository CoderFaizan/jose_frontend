function SkeletonLoader() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      <div>
        <div className="skeleton" style={{ height: 40, width: 300, marginBottom: '0.5rem' }} />
        <div className="skeleton" style={{ height: 24, width: 400 }} />
      </div>

      <div className="grid-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <div className="skeleton" style={{ width: 48, height: 48, borderRadius: '1rem' }} />
              <div className="skeleton" style={{ width: 60, height: 24, borderRadius: 9999 }} />
            </div>
            <div className="skeleton" style={{ height: 16, width: 80, marginBottom: '0.5rem' }} />
            <div className="skeleton" style={{ height: 32, width: 120 }} />
          </div>
        ))}
      </div>

      <div className="grid-2">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <div>
                <div className="skeleton" style={{ height: 24, width: 150, marginBottom: '0.5rem' }} />
                <div className="skeleton" style={{ height: 16, width: 200 }} />
              </div>
              <div className="skeleton" style={{ width: 48, height: 48, borderRadius: '0.5rem' }} />
            </div>
            <div className="skeleton" style={{ height: 320, width: '100%', borderRadius: '1rem' }} />
            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--gray-100)' }}>
              <div className="skeleton" style={{ height: 16, width: 250 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default SkeletonLoader
