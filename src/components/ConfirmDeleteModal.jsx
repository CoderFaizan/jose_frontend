import { FiAlertTriangle, FiTrash2, FiLoader } from 'react-icons/fi'

function ConfirmDeleteModal({ isOpen, onClose, onConfirm, itemName, itemType = 'item', isLoading = false }) {
  if (!isOpen) return null

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !isLoading) {
      onClose()
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && !isLoading) {
      onClose()
    }
    if (e.key === 'Enter' && !isLoading) {
      onConfirm()
    }
  }

  return (
    <div
      className="modal-backdrop"
      onClick={handleBackdropClick}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1rem',
      }}
    >
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'white',
          borderRadius: '1rem',
          border: '1px solid rgba(255, 255, 255, 0.8)',
          boxShadow: 'var(--shadow-2xl)',
          maxWidth: '400px',
          width: '100%',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            background: 'var(--error-50)',
            padding: '1.5rem',
            borderBottom: '1px solid var(--error-100)',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <div
            style={{
              width: '3rem',
              height: '3rem',
              background: 'var(--error-100)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--error-600)',
            }}
          >
            <FiAlertTriangle size={20} />
          </div>
          <div>
            <h3
              style={{
                margin: 0,
                fontSize: '1.125rem',
                fontWeight: 700,
                color: 'var(--error-800)',
              }}
            >
              Confirm Delete
            </h3>
            <p
              style={{
                margin: '0.25rem 0 0',
                fontSize: '0.875rem',
                color: 'var(--error-600)',
                fontWeight: 500,
              }}
            >
              This action cannot be undone
            </p>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '1.5rem' }}>
          <p
            style={{
              margin: 0,
              fontSize: '1rem',
              color: 'var(--gray-700)',
              lineHeight: 1.6,
            }}
          >
            Are you sure you want to delete{' '}
            <strong style={{ color: 'var(--gray-900)' }}>
              {itemName || `this ${itemType}`}
            </strong>
            ? This action will permanently remove the {itemType} and cannot be undone.
          </p>
        </div>

        {/* Footer */}
        <div
          className="modal-footer"
          style={{
            padding: '1.5rem',
            borderTop: '1px solid var(--gray-100)',
            display: 'flex',
            gap: '0.75rem',
            justifyContent: 'flex-end',
            background: 'var(--gray-50)',
          }}
        >
          <button
            className="btn btn-outline"
            onClick={onClose}
            disabled={isLoading}
            style={{
              padding: '0.625rem 1.25rem',
              fontSize: '0.9375rem',
              fontWeight: 600,
              borderRadius: '0.5rem',
              transition: 'all 0.2s ease',
              border: '1px solid var(--gray-200)',
              background: 'white',
              color: 'var(--gray-700)',
              opacity: isLoading ? 0.6 : 1,
              cursor: isLoading ? 'not-allowed' : 'pointer',
            }}
            onMouseEnter={(e) => {
              if (!isLoading) e.target.style.background = 'var(--gray-50)'
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'white'
            }}
          >
            Cancel
          </button>
          <button
            className="btn"
            onClick={onConfirm}
            disabled={isLoading}
            style={{
              padding: '0.625rem 1.25rem',
              fontSize: '0.9375rem',
              fontWeight: 600,
              borderRadius: '0.5rem',
              background: 'var(--error-600)',
              color: 'white',
              border: 'none',
              boxShadow: 'var(--shadow-md)',
              transition: 'all 0.2s ease',
              opacity: isLoading ? 0.8 : 1,
              cursor: isLoading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.target.style.background = 'var(--error-700)'
                e.target.style.transform = 'translateY(-1px)'
                e.target.style.boxShadow = 'var(--shadow-lg)'
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'var(--error-600)'
              e.target.style.transform = 'translateY(0)'
              e.target.style.boxShadow = 'var(--shadow-md)'
            }}
          >
            {isLoading ? (
              <>
                <FiLoader size={16} className="animate-spin" style={{ flexShrink: 0 }} />
                Deleting...
              </>
            ) : (
              <>
                <FiTrash2 size={16} />
                Delete {itemType}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDeleteModal