import { useState, useEffect } from 'react'
import { FiPlus, FiX } from 'react-icons/fi'

function AddModal({
  isOpen,
  onClose,
  onSave,
  title = 'Add New Item',
  itemName = 'item',
  fields = [],
  isLoading = false
}) {
  const [formData, setFormData] = useState({})

  useEffect(() => {
    if (isOpen) {
      // Initialize form data with default values
      const initialData = {}
      fields.forEach(field => {
        initialData[field.name] = field.defaultValue || ''
      })
      setFormData(initialData)
    }
  }, [isOpen, fields])

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  const handleInputChange = (fieldName, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: value
    }))
  }

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !isLoading) {
      onClose()
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && !isLoading) {
      onClose()
    }
  }

  if (!isOpen) return null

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
          maxWidth: '500px',
          width: '100%',
          maxHeight: '90vh',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Header */}
        <div
          style={{
            background: 'var(--gradient-primary)',
            color: 'white',
            padding: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '2.5rem',
                height: '2.5rem',
                background: 'rgba(255, 255, 255, 0.2)',
                borderRadius: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FiPlus size={16} />
            </div>
            <div>
              <h3
                style={{
                  margin: 0,
                  fontSize: '1.125rem',
                  fontWeight: 700,
                }}
              >
                {title}
              </h3>
              <p
                style={{
                  margin: '0.125rem 0 0',
                  fontSize: '0.875rem',
                  opacity: 0.9,
                  fontWeight: 500,
                }}
              >
                Create a new {itemName}
              </p>
            </div>
          </div>
          {!isLoading && (
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                border: 'none',
                borderRadius: '0.5rem',
                padding: '0.5rem',
                color: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.3)'
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.2)'
              }}
            >
              <FiX size={18} />
            </button>
          )}
        </div>

        {/* Body */}
        <div style={{ padding: '1.5rem', maxHeight: '60vh', overflowY: 'auto' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {fields.map((field) => (
              <div key={field.name}>
                <label
                  style={{
                    fontSize: '0.875rem',
                    color: 'var(--gray-600)',
                    fontWeight: 600,
                    marginBottom: '0.5rem',
                    display: 'block',
                  }}
                >
                  {field.label} {field.required && <span style={{ color: 'var(--error-500)' }}>*</span>}
                </label>

                {field.type === 'select' ? (
                  <select
                    value={formData[field.name] || ''}
                    onChange={(e) => handleInputChange(field.name, e.target.value)}
                    className="select"
                    required={field.required}
                    disabled={isLoading}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid var(--gray-200)',
                      borderRadius: '0.5rem',
                      fontSize: '0.9375rem',
                      background: 'var(--gray-50)',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <option value="">{field.placeholder || `Select ${field.label.toLowerCase()}`}</option>
                    {field.options?.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    value={formData[field.name] || ''}
                    onChange={(e) => handleInputChange(field.name, e.target.value)}
                    placeholder={field.placeholder}
                    required={field.required}
                    disabled={isLoading}
                    rows={field.rows || 3}
                    className="input"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid var(--gray-200)',
                      borderRadius: '0.5rem',
                      fontSize: '0.9375rem',
                      background: 'var(--gray-50)',
                      resize: 'vertical',
                      transition: 'all 0.2s ease',
                    }}
                  />
                ) : field.type === 'checkbox' ? (
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={formData[field.name] || false}
                      onChange={(e) => handleInputChange(field.name, e.target.checked)}
                      disabled={isLoading}
                      style={{
                        width: '1rem',
                        height: '1rem',
                        accentColor: 'var(--primary-500)',
                      }}
                    />
                    <span style={{ fontSize: '0.875rem', color: 'var(--gray-700)' }}>
                      {field.label}
                    </span>
                  </label>
                ) : (
                  <input
                    type={field.type || 'text'}
                    value={formData[field.name] || ''}
                    onChange={(e) => handleInputChange(field.name, e.target.value)}
                    placeholder={field.placeholder}
                    required={field.required}
                    disabled={isLoading}
                    className="input"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid var(--gray-200)',
                      borderRadius: '0.5rem',
                      fontSize: '0.9375rem',
                      background: 'var(--gray-50)',
                      transition: 'all 0.2s ease',
                    }}
                  />
                )}
              </div>
            ))}
          </form>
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
              opacity: isLoading ? 0.6 : 1,
            }}
          >
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={isLoading}
            style={{
              padding: '0.625rem 1.25rem',
              fontSize: '0.9375rem',
              fontWeight: 600,
              borderRadius: '0.5rem',
              boxShadow: 'var(--shadow-md)',
              transition: 'all 0.2s ease',
              opacity: isLoading ? 0.6 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
            onMouseEnter={(e) => {
              if (!isLoading) {
                e.target.style.transform = 'translateY(-1px)'
                e.target.style.boxShadow = 'var(--shadow-lg)'
              }
            }}
            onMouseLeave={(e) => {
              if (!isLoading) {
                e.target.style.transform = 'translateY(0)'
                e.target.style.boxShadow = 'var(--shadow-md)'
              }
            }}
          >
            {isLoading ? (
              <>
                <div
                  style={{
                    width: '16px',
                    height: '16px',
                    border: '2px solid transparent',
                    borderTop: '2px solid currentColor',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                  }}
                />
                Creating...
              </>
            ) : (
              <>
                <FiPlus size={16} />
                Create {itemName}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default AddModal