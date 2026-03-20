import { useState, useEffect } from 'react'
import { BASE_API_URL } from '../constants/api'
import {
  FiLayers,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiEye,
  FiMoreVertical,
  FiArrowUp,
  FiArrowDown,
} from 'react-icons/fi'
import ConfirmDeleteModal from './ConfirmDeleteModal'
import EditModal from './EditModal'
import AddModal from './AddModal'

const mockStages = [
  { id: 1, stage_name: 'Planning', sort_order: 1, color_code: '#3b82f6' },
  { id: 2, stage_name: 'Design', sort_order: 2, color_code: '#f59e0b' },
  { id: 3, stage_name: 'Development', sort_order: 3, color_code: '#10b981' },
  { id: 4, stage_name: 'Testing', sort_order: 4, color_code: '#ef4444' },
  { id: 5, stage_name: 'Deployment', sort_order: 5, color_code: '#8b5cf6' },
  { id: 6, stage_name: 'Maintenance', sort_order: 6, color_code: '#6b7280' },
]

function ProductionStages() {
  const [stages, setStages] = useState([])
  const [filteredStages, setFilteredStages] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isAddStageOpen, setIsAddStageOpen] = useState(false)
  const [isEditStageOpen, setIsEditStageOpen] = useState(false)
  const [isDeleteStageOpen, setIsDeleteStageOpen] = useState(false)
  const [selectedStage, setSelectedStage] = useState(null)
  const [stageToDelete, setStageToDelete] = useState(null)

  // Modal states
  const [isAddingStage, setIsAddingStage] = useState(false)
  const [isEditingStage, setIsEditingStage] = useState(false)
  const [movingStages, setMovingStages] = useState(new Set()) // Track which stages are being moved

  useEffect(() => {
    fetchStages()
  }, [])

  const fetchStages = async () => {
    try {
      const response = await fetch(`${BASE_API_URL}/api/production-stages`, {
        headers: {
          'Accept': 'application/json',
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch stages')
      }

      const result = await response.json()

      if (result.success) {
        setStages(result.data)
        setFilteredStages(result.data)
      } else {
        console.error('Failed to fetch stages:', result.message)
      }
    } catch (error) {
      console.error('Error fetching stages:', error)
      // Fallback to mock data if API fails
      setStages(mockStages)
      setFilteredStages(mockStages)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let filtered = stages
    if (searchTerm) {
      filtered = filtered.filter(stage =>
        stage.stage_name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    // Sort by sort_order
    filtered = filtered.sort((a, b) => a.sort_order - b.sort_order)
    setFilteredStages(filtered)
  }, [stages, searchTerm])

  const handleAddStage = async (formData) => {
    setIsAddingStage(true)

    try {
      const response = await fetch(`${BASE_API_URL}/api/production-stages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          stage_name: formData.stage_name,
          sort_order: parseInt(formData.sort_order),
          color_code: formData.color_code,
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to create stage')
      }

      const result = await response.json()

      if (result.success) {
        setStages([...stages, result.data])
        setIsAddStageOpen(false)
        // Refresh the data to ensure proper ordering
        fetchStages()
      } else {
        console.error('Failed to create stage:', result.message)
        alert('Failed to create stage: ' + result.message)
      }
    } catch (error) {
      console.error('Error creating stage:', error)
      alert('Error creating stage: ' + error.message)
    } finally {
      setIsAddingStage(false)
    }
  }

  const handleEditStage = async (formData) => {
    if (!selectedStage) return

    setIsEditingStage(true)

    try {
      const response = await fetch(`${BASE_API_URL}/api/production-stages/${selectedStage.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          stage_name: formData.stage_name,
          sort_order: parseInt(formData.sort_order),
          color_code: formData.color_code,
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to update stage')
      }

      const result = await response.json()

      if (result.success) {
        setStages(stages.map(stage =>
          stage.id === selectedStage.id ? result.data : stage
        ))
        setIsEditStageOpen(false)
        setSelectedStage(null)
        // Refresh the data to ensure proper ordering
        fetchStages()
      } else {
        console.error('Failed to update stage:', result.message)
        alert('Failed to update stage: ' + result.message)
      }
    } catch (error) {
      console.error('Error updating stage:', error)
      alert('Error updating stage: ' + error.message)
    } finally {
      setIsEditingStage(false)
    }
  }

  const handleDeleteStageConfirm = async () => {
    if (!stageToDelete) return

    try {
      const response = await fetch(`${BASE_API_URL}/api/production-stages/${stageToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to delete stage')
      }

      const result = await response.json()

      if (result.success) {
        setStages(stages.filter(stage => stage.id !== stageToDelete.id))
        setIsDeleteStageOpen(false)
        setStageToDelete(null)
      } else {
        console.error('Failed to delete stage:', result.message)
        alert('Failed to delete stage: ' + result.message)
      }
    } catch (error) {
      console.error('Error deleting stage:', error)
      alert('Error deleting stage: ' + error.message)
    }
  }

  const moveStage = async (stageId, direction) => {
    setMovingStages(prev => new Set([...prev, stageId]))

    try {
      // Call the API to move the stage
      const response = await fetch(`${BASE_API_URL}/api/production-stages/${stageId}/move`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          direction: direction
        })
      })

      if (!response.ok) {
        throw new Error('Failed to move stage')
      }

      const result = await response.json()

      if (result.success) {
        // Update local state with the new order from the API
        setStages(result.data)
      } else {
        console.error('Failed to move stage:', result.message)
        alert('Failed to move stage: ' + result.message)
      }
    } catch (error) {
      console.error('Error moving stage:', error)
      alert('Error moving stage. Please try again.')
    } finally {
      setMovingStages(prev => {
        const newSet = new Set(prev)
        newSet.delete(stageId)
        return newSet
      })
    }
  }

  const stageStats = [
    { title: 'Total Stages', value: stages.length, change: '+2', icon: FiLayers, color: 'var(--primary-500)', bg: 'rgba(59, 130, 246, 0.1)' },
    { title: 'Active Stages', value: stages.length, change: '100%', icon: FiEye, color: 'var(--success)', bg: 'rgba(16, 185, 129, 0.1)' },
  ]

  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div className="grid-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="card" style={{ padding: '1.5rem' }}>
              <div className="skeleton" style={{ height: 48, width: 48, borderRadius: '1rem', marginBottom: '1rem' }} />
              <div className="skeleton" style={{ height: 24, width: 100, marginBottom: '0.5rem' }} />
              <div className="skeleton" style={{ height: 32, width: 80 }} />
            </div>
          ))}
        </div>
        <div className="card" style={{ padding: '1.5rem' }}>
          <div className="skeleton" style={{ height: 32, width: 200, marginBottom: '1rem' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 60, width: '100%', borderRadius: '0.5rem' }} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="card" style={{ padding: '2rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'var(--gradient-secondary)', borderRadius: '1.5rem 1.5rem 0 0' }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>
            <div style={{ fontSize: '1.875rem', fontWeight: 900, color: 'var(--gray-800)', marginBottom: '0.5rem' }}>Production Stages 🎭</div>
            <div style={{ fontSize: '1.125rem', color: 'var(--gray-600)', fontWeight: 500, maxWidth: 600 }}>Manage your production workflow stages and their order</div>
          </div>
          <div style={{ width: 64, height: 64, background: 'var(--gradient-secondary)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-lg)' }}>
            <FiLayers size={32} color="white" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          {stageStats.map((stat) => (
            <span key={stat.title} style={{ background: stat.bg, color: stat.color, padding: '0.5rem 1rem', borderRadius: 9999, fontSize: '0.875rem', fontWeight: 600, border: `1px solid ${stat.color}33` }}>
              {stat.title}: {stat.value}
            </span>
          ))}
        </div>
      </div>

      <div className="grid-4">
        {stageStats.map((stat) => (
          <div key={stat.title} className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ padding: '0.75rem', background: stat.bg, borderRadius: '0.5rem', color: stat.color }}>
                <stat.icon size={24} />
              </div>
              <span style={{ color: stat.change.startsWith('+') ? 'var(--success)' : 'var(--error)', fontSize: '0.875rem', fontWeight: 600 }}>{stat.change}</span>
            </div>
            <div style={{ fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '0.5rem', fontWeight: 500 }}>{stat.title}</div>
            <div style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--gray-800)' }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, background: 'var(--gradient-primary)', borderRadius: '1.5rem 1.5rem 0 0' }} />
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--gray-100)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-800)', marginBottom: '0.25rem' }}>All Production Stages</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', fontWeight: 500 }}>Configure and reorder your production workflow</div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => setIsAddStageOpen(true)}
              style={{
                padding: '0.75rem 1.5rem',
                fontSize: '0.9375rem',
                fontWeight: 600,
                borderRadius: '0.75rem',
                boxShadow: 'var(--shadow-md)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-1px)'
                e.target.style.boxShadow = 'var(--shadow-lg)'
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)'
                e.target.style.boxShadow = 'var(--shadow-md)'
              }}
            >
              <FiPlus size={18} />
              Add Stage
            </button>
          </div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 400, flex: 1, minWidth: 200 }}>
              <input
                type="search"
                placeholder="Search stages by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input"
              />
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ paddingLeft: '1.5rem' }}>Stage Name</th>
                <th>Sort Order</th>
                <th>Color Code</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStages.map((stage) => (
                <tr key={stage.id}>
                  <td style={{ paddingLeft: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div
                        style={{
                          width: '2rem',
                          height: '2rem',
                          background: stage.color_code,
                          borderRadius: '0.5rem',
                          border: '2px solid white',
                          boxShadow: 'var(--shadow-sm)',
                        }}
                      />
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--gray-800)' }}>{stage.stage_name}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--gray-700)' }}>{stage.sort_order}</span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                        <button
                          onClick={() => moveStage(stage.id, 'up')}
                          disabled={stage.sort_order === Math.min(...stages.map(s => s.sort_order)) || movingStages.has(stage.id)}
                          style={{
                            padding: '4px 6px',
                            background: 'var(--gray-50)',
                            border: '1px solid var(--gray-200)',
                            borderRadius: '3px',
                            color: stage.sort_order === Math.min(...stages.map(s => s.sort_order)) || movingStages.has(stage.id) ? 'var(--gray-300)' : 'var(--gray-600)',
                            cursor: stage.sort_order === Math.min(...stages.map(s => s.sort_order)) || movingStages.has(stage.id) ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                          onMouseEnter={(e) => {
                            if (stage.sort_order !== Math.min(...stages.map(s => s.sort_order)) && !movingStages.has(stage.id)) {
                              e.target.style.background = 'var(--gray-100)'
                              e.target.style.color = 'var(--gray-800)'
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (stage.sort_order !== Math.min(...stages.map(s => s.sort_order)) && !movingStages.has(stage.id)) {
                              e.target.style.background = 'var(--gray-50)'
                              e.target.style.color = 'var(--gray-600)'
                            }
                          }}
                          title="Move up"
                        >
                          {movingStages.has(stage.id) ? (
                            <div
                              style={{
                                width: '12px',
                                height: '12px',
                                border: '2px solid transparent',
                                borderTop: '2px solid currentColor',
                                borderRadius: '50%',
                                animation: 'spin 1s linear infinite',
                              }}
                            />
                          ) : (
                            <FiArrowUp size={12} />
                          )}
                        </button>
                        <button
                          onClick={() => moveStage(stage.id, 'down')}
                          disabled={stage.sort_order === Math.max(...stages.map(s => s.sort_order)) || movingStages.has(stage.id)}
                          style={{
                            padding: '4px 6px',
                            background: 'var(--gray-50)',
                            border: '1px solid var(--gray-200)',
                            borderRadius: '3px',
                            color: stage.sort_order === Math.max(...stages.map(s => s.sort_order)) || movingStages.has(stage.id) ? 'var(--gray-300)' : 'var(--gray-600)',
                            cursor: stage.sort_order === Math.max(...stages.map(s => s.sort_order)) || movingStages.has(stage.id) ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                          onMouseEnter={(e) => {
                            if (stage.sort_order !== Math.max(...stages.map(s => s.sort_order)) && !movingStages.has(stage.id)) {
                              e.target.style.background = 'var(--gray-100)'
                              e.target.style.color = 'var(--gray-800)'
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (stage.sort_order !== Math.max(...stages.map(s => s.sort_order)) && !movingStages.has(stage.id)) {
                              e.target.style.background = 'var(--gray-50)'
                              e.target.style.color = 'var(--gray-600)'
                            }
                          }}
                          title="Move down"
                        >
                          {movingStages.has(stage.id) ? (
                            <div
                              style={{
                                width: '12px',
                                height: '12px',
                                border: '2px solid transparent',
                                borderTop: '2px solid currentColor',
                                borderRadius: '50%',
                                animation: 'spin 1s linear infinite',
                              }}
                            />
                          ) : (
                            <FiArrowDown size={12} />
                          )}
                        </button>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div
                        style={{
                          width: '2rem',
                          height: '2rem',
                          background: stage.color_code,
                          borderRadius: '0.25rem',
                          border: '1px solid var(--gray-200)',
                        }}
                      />
                      <code style={{ fontSize: '0.8125rem', color: 'var(--gray-600)', fontFamily: 'monospace' }}>
                        {stage.color_code}
                      </code>
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div
                      className="btn-group"
                      style={{
                        display: 'inline-flex',
                        borderRadius: '0.75rem',
                        overflow: 'hidden',
                        border: '1px solid var(--gray-200)',
                        boxShadow: 'var(--shadow-sm)',
                      }}
                    >
                      <button
                        className="btn-text"
                        style={{
                          padding: '0.5rem 0.875rem',
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          color: 'var(--primary-600)',
                          background: 'transparent',
                          border: 'none',
                          borderRight: '1px solid var(--gray-200)',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          whiteSpace: 'nowrap',
                        }}
                        onClick={() => {
                          setSelectedStage(stage)
                          setIsEditStageOpen(true)
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'var(--primary-50)'
                          e.target.style.color = 'var(--primary-700)'
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent'
                          e.target.style.color = 'var(--primary-600)'
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-text"
                        style={{
                          padding: '0.5rem 0.875rem',
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          color: 'var(--error-600)',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          whiteSpace: 'nowrap',
                        }}
                        onClick={() => {
                          setStageToDelete(stage)
                          setIsDeleteStageOpen(true)
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'var(--error-50)'
                          e.target.style.color = 'var(--error-700)'
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent'
                          e.target.style.color = 'var(--error-600)'
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredStages.length === 0 && (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <FiLayers size={48} color="var(--gray-300)" />
            <div style={{ fontSize: '1.125rem', color: 'var(--gray-500)', marginTop: '1rem', fontWeight: 500 }}>No production stages found</div>
          </div>
        )}
      </div>

      {/* Global Modal Components */}
      <AddModal
        isOpen={isAddStageOpen}
        onClose={() => setIsAddStageOpen(false)}
        onSave={handleAddStage}
        title="Add Production Stage"
        itemName="Stage"
        isLoading={isAddingStage}
        fields={[
          {
            name: 'stage_name',
            label: 'Stage Name',
            type: 'text',
            placeholder: 'Enter stage name',
            required: true,
          },
          {
            name: 'sort_order',
            label: 'Sort Order',
            type: 'number',
            placeholder: 'Enter sort order (unique)',
            required: true,
          },
          {
            name: 'color_code',
            label: 'Color Code',
            type: 'text',
            placeholder: '#3b82f6',
            required: true,
          },
        ]}
      />

      <EditModal
        isOpen={isEditStageOpen}
        onClose={() => setIsEditStageOpen(false)}
        onSave={handleEditStage}
        title="Edit Production Stage"
        itemName="Stage"
        isLoading={isEditingStage}
        initialData={selectedStage ? {
          stage_name: selectedStage.stage_name,
          sort_order: selectedStage.sort_order.toString(),
          color_code: selectedStage.color_code,
        } : {}}
        fields={[
          {
            name: 'stage_name',
            label: 'Stage Name',
            type: 'text',
            placeholder: 'Enter stage name',
            required: true,
          },
          {
            name: 'sort_order',
            label: 'Sort Order',
            type: 'number',
            placeholder: 'Enter sort order (unique)',
            required: true,
          },
          {
            name: 'color_code',
            label: 'Color Code',
            type: 'text',
            placeholder: '#3b82f6',
            required: true,
          },
        ]}
      />

      <ConfirmDeleteModal
        isOpen={isDeleteStageOpen}
        onClose={() => setIsDeleteStageOpen(false)}
        onConfirm={handleDeleteStageConfirm}
        itemName={stageToDelete?.stage_name}
        itemType="Production Stage"
      />
    </div>
  )
}

export default ProductionStages