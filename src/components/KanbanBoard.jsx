import { useMemo, useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { BASE_API_URL, WEBSOCKET_URL } from '../constants/api'
import { useAuth } from '../contexts/AuthContext'
import io from 'socket.io-client'
import {
  FiCircle,
  FiPlayCircle,
  FiCheckCircle,
  FiAlertTriangle,
  FiClock,
  FiFlag,
  FiUser,
  FiBarChart2,
  FiTrendingUp,
  FiLoader,
  FiChevronRight,
  FiChevronLeft,
  FiCopy,
  FiPaperclip,
  FiEdit,
} from 'react-icons/fi'

// Default column icons for different stage positions
const getColumnIcon = (index) => {
  const icons = [FiCircle, FiPlayCircle, FiCheckCircle, FiAlertTriangle, FiClock, FiFlag]
  return icons[index % icons.length]
}

// Default gradients for different stage positions
const getColumnGradient = (colorCode) => {
  // Create a subtle gradient based on the stage color
  const r = parseInt(colorCode.slice(1, 3), 16)
  const g = parseInt(colorCode.slice(3, 5), 16)
  const b = parseInt(colorCode.slice(5, 7), 16)

  // Create lighter and darker versions
  const lightR = Math.min(255, r + 60)
  const lightG = Math.min(255, g + 60)
  const lightB = Math.min(255, b + 60)

  const lightColor = `rgb(${lightR}, ${lightG}, ${lightB})`
  const darkColor = `rgb(${r}, ${g}, ${b})`

  return `linear-gradient(135deg, ${lightColor} 0%, ${darkColor} 100%)`
}

function getPaymentStatusStyle(paymentStatus) {
  switch (paymentStatus) {
    case 'paid':
      return { color: '#15803d', background: '#bbf7d0', label: 'Paid' }
    case 'partial':
      return { color: '#c2410c', background: '#fed7aa', label: 'Partial' }
    case 'overdue':
      return { color: '#b91c1c', background: '#fee2e2', label: 'Overdue' }
    case 'refunded':
      return { color: '#7c2d12', background: '#fed7aa', label: 'Refunded' }
    case 'cancelled':
      return { color: '#6b7280', background: '#f3f4f6', label: 'Cancelled' }
    default:
      return { color: '#f59e0b', background: '#fef3c7', label: 'Pending' }
  }
}

function getAssigneeInitials(name) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

function getAssigneeColor(name) {
  const colors = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899']
  const index = name.length % colors.length
  return colors[index]
}

function KanbanBoard() {
  const { getAuthHeaders } = useAuth()
  const [columns, setColumns] = useState([])
  const [productionStages, setProductionStages] = useState([])
  const [orders, setOrders] = useState([])
  const [isLoadingStages, setIsLoadingStages] = useState(true)
  const [isLoadingOrders, setIsLoadingOrders] = useState(true)
  const [draggedTaskId, setDraggedTaskId] = useState(null)
  const [sourceColumnId, setSourceColumnId] = useState(null)
  const [draggedOverColumnId, setDraggedOverColumnId] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUpdatingOrder, setIsUpdatingOrder] = useState(false)

  // Real-time update state
  const [realTimeStatus, setRealTimeStatus] = useState('connecting') // 'connecting', 'connected', 'disconnected'
  const socketRef = useRef(null)

  // Initialize real-time updates
  useEffect(() => {
    initializeRealTimeUpdates()

    return () => {
      // Cleanup on unmount
      if (socketRef.current) {
        socketRef.current.disconnect()
      }
    }
  }, [])

  // Fetch production stages and orders from API
  useEffect(() => {
    fetchProductionStages()
    fetchOrders()
  }, [])

  // Initialize real-time updates (WebSocket-based)
  const initializeRealTimeUpdates = () => {
    console.log('Initializing WebSocket real-time updates')

    try {
      // Connect to WebSocket server (see WEBSOCKET_URL in constants/api.js)
      socketRef.current = io(WEBSOCKET_URL, {
        transports: ['websocket', 'polling'],
        timeout: 10000,
      })

      socketRef.current.on('connect', () => {
        console.log('✅ Connected to WebSocket server')
        setRealTimeStatus('connected')

        // Join orders room
        socketRef.current.emit('join', 'orders')
        console.log('📡 Joined orders room')
      })

      socketRef.current.on('order.production-stage.updated', (data) => {
        console.log('🔄 SOCKET EVENT RECEIVED FROM OTHER USER:', data)

        // Show notification for real-time update
        toast.info(`Order #${data.order_id} moved by another user`, {
          icon: '🔄',
          position: 'top-right',
          autoClose: 4000,
        })

        // Update local state for real-time updates from other users
        setOrders((prevOrders) => {
          return prevOrders.map((order) => {
            if (order.id === data.order_id) {
              console.log(`🔄 Updating order ${order.id} stage to ${data.new_stage_id} from socket`)
              return {
                ...order,
                production_stage_id: data.new_stage_id
              }
            }
            return order
          })
        })
      })

      socketRef.current.on('order.created', (data) => {
        console.log('🆕 ORDER CREATED EVENT RECEIVED:', data)

        // Show notification for new order
        toast.info(`New order #${data.order_id} created by another user`, {
          icon: '📋',
          position: 'top-right',
          autoClose: 4000,
        })

        // Add the new order to local state
        setOrders((prevOrders) => {
          // Check if order already exists to avoid duplicates
          const orderExists = prevOrders.some(order => order.id === data.order_id)
          if (!orderExists) {
            console.log(`🆕 Adding new order ${data.order_id} to local state`)
            return [...prevOrders, data.order_data]
          }
          return prevOrders
        })
      })

      socketRef.current.on('disconnect', () => {
        console.log('Disconnected from WebSocket server')
        setRealTimeStatus('disconnected')
      })

      socketRef.current.on('connect_error', (error) => {
        console.log('❌ WebSocket connection failed:', error.message)
        setRealTimeStatus('disconnected')
      })

      // Debug: Listen for all events
      socketRef.current.onAny((event, ...args) => {
        console.log('🔍 Socket event received:', event, args)
      })

    } catch (error) {
      console.error('Failed to initialize WebSocket connection:', error)
      setRealTimeStatus('disconnected')
    }
  }


  // Build columns with orders grouped by production stage
  useEffect(() => {
    if (productionStages.length > 0 && !isLoadingOrders) {
      // Sort production stages by sort_order to ensure consistent display
      const sortedStages = [...productionStages].sort((a, b) => a.sort_order - b.sort_order)

      const columnsWithOrders = sortedStages.map((stage, index) => {
        // Filter orders by production stage (ensure orders is an array and handle null/undefined production_stage_id)
        const ordersInStage = (orders || []).filter(order => order.production_stage_id && order.production_stage_id === stage.id)

        // Convert orders to task format
        const tasks = ordersInStage.map(order => ({
          id: `order-${order.id}`,
          orderId: order.id,
          title: `Order #${order.id}`,
          assignee: order.salesPerson ? order.salesPerson.name : 'Unassigned',
          customer: order.customer ? order.customer.customer_name : 'Unknown Customer',
          deliveryDate: order.delivery_date,
          status: order.status,
          paymentStatus: order.payment_status,
          totalAmount: order.total_amount,
          orderSource: order.order_source,
          tags: [order.status, order.order_source],
          orderItems: order.orderItems || [],
          orderFiles: order.orderFiles || []
        }))

        return {
          id: stage.id.toString(),
          title: stage.stage_name,
          icon: getColumnIcon(index),
          accent: stage.color_code,
          bgGradient: getColumnGradient(stage.color_code),
          tasks: tasks,
        }
      })

      setColumns(columnsWithOrders)
    }
  }, [productionStages, orders, isLoadingOrders])


  const fetchProductionStages = async () => {
    try {
      console.log('Fetching production stages...')
      const authHeaders = getAuthHeaders()
      console.log('Auth headers:', authHeaders)

      const response = await fetch(`${BASE_API_URL}/api/production-stages`, {
        headers: {
          ...authHeaders,
          'Accept': 'application/json',
        }
      })

      console.log('Production stages response status:', response.status)

      if (response.status === 401) {
        console.error('Authentication required for production stages')
        throw new Error('Authentication required. Please log in again.')
      }

      if (!response.ok) {
        console.error('Production stages API error:', response.status, response.statusText)
        throw new Error('Failed to fetch production stages')
      }

      const result = await response.json()
      console.log('Production stages result:', result)

      if (result.success) {
        // Production stages API returns data as result.data.production_stages
        const stagesArray = result.data.production_stages || []
        console.log('Production stages array:', stagesArray)

        // Sort production stages by sort_order (already sorted by API, but ensure consistency)
        const sortedStages = [...stagesArray].sort((a, b) => a.sort_order - b.sort_order)
        console.log('Sorted stages:', sortedStages)

        setProductionStages(sortedStages)
        // Create columns from stages (will be populated with orders in buildColumns function)
        const stageColumns = sortedStages.map((stage, index) => ({
          id: stage.id.toString(),
          title: stage.stage_name,
          icon: getColumnIcon(index),
          accent: stage.color_code,
          bgGradient: getColumnGradient(stage.color_code),
          tasks: [], // Will be populated when orders are loaded
        }))
        setColumns(stageColumns)
      } else {
        console.error('Failed to fetch production stages:', result.message)
        // Fallback to default columns if API fails
        setColumns([
          {
            id: 'fallback',
            title: 'Loading...',
            icon: FiLoader,
            accent: 'var(--gray-400)',
            bgGradient: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
            tasks: [],
          }
        ])
      }
    } catch (error) {
      console.error('Error fetching production stages:', error)

      if (error.message.includes('Authentication required')) {
        // Show authentication error
        setColumns([
          {
            id: 'auth-error',
            title: 'Authentication Required',
            icon: FiLoader,
            accent: 'var(--error)',
            bgGradient: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
            tasks: [],
          }
        ])
        toast.error('Please log in to view the Kanban board.', {
          icon: '🔒',
          position: 'top-right',
          autoClose: 5000,
        })
      } else {
        // Fallback to default columns if API fails
        setColumns([
          {
            id: 'fallback',
            title: 'Error Loading',
            icon: FiLoader,
            accent: 'var(--gray-400)',
            bgGradient: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
            tasks: [],
          }
        ])
      }
    } finally {
      setIsLoadingStages(false)
    }
  }

  const fetchOrders = async () => {
    try {
      console.log('Fetching orders...')
      const authHeaders = getAuthHeaders()
      console.log('Auth headers for orders:', authHeaders)

      const response = await fetch(`${BASE_API_URL}/api/orders`, {
        headers: {
          ...authHeaders,
        }
      })

      console.log('Orders response status:', response.status)

      if (response.status === 401) {
        console.error('Authentication required for orders')
        throw new Error('Authentication required. Please log in again.')
      }

      if (!response.ok) {
        console.error('Orders API error:', response.status, response.statusText)
        throw new Error('Failed to fetch orders')
      }

      const result = await response.json()
      console.log('Orders result:', result)

      if (result.success) {
        const ordersData = result.data.orders || []
        console.log('Orders data:', ordersData)
        setOrders(ordersData)

        // WebSocket handles real-time updates automatically
      } else {
        console.error('Failed to fetch orders:', result.message)
        setOrders([])
      }
    } catch (error) {
      console.error('Error fetching orders:', error)

      if (error.message.includes('Authentication required')) {
        console.error('Orders fetch failed due to authentication')
        setOrders([])
        // Don't show alert here as production stages already handles auth errors
      } else {
        setOrders([])
      }
    } finally {
      setIsLoadingOrders(false)
    }
  }

  const stats = useMemo(() => {
    const total = columns.reduce((acc, column) => acc + column.tasks.length, 0)
    const completed = columns.reduce((acc, column) =>
      acc + column.tasks.filter(task => task.status === 'completed').length, 0)

    return { total, completed }
  }, [columns])

  const handleDragStart = (taskId, columnId, event) => {
    // Prevent dragging if an update is in progress
    if (isUpdatingOrder) {
      event.preventDefault()
      toast.info('Please wait for the current update to complete.', {
        icon: '⏳',
        duration: 2000,
      })
      return
    }

    const rect = event.target.getBoundingClientRect()
    const offsetX = event.clientX - rect.left
    const offsetY = event.clientY - rect.top

    setDraggedTaskId(taskId)
    setSourceColumnId(columnId)
    setIsDragging(true)

    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', taskId)

    // Create enhanced custom drag image that follows the cursor
    const dragImage = event.target.cloneNode(true)
    dragImage.id = 'drag-preview-element'
    dragImage.style.position = 'fixed'
    dragImage.style.top = '-1000px'
    dragImage.style.left = '-1000px'
    dragImage.style.width = Math.max(rect.width, 280) + 'px'
    dragImage.style.height = rect.height + 'px'
    dragImage.style.minHeight = '120px'
    dragImage.style.opacity = '0.95'
    dragImage.style.transform = 'rotate(2deg) scale(1.02)'
    dragImage.style.pointerEvents = 'none'
    dragImage.style.zIndex = '9999'
    dragImage.style.boxShadow = 'var(--shadow-2xl), 0 0 30px rgba(0, 0, 0, 0.15), 0 0 60px rgba(59, 130, 246, 0.1)'
    dragImage.style.border = '2px solid var(--primary-400)'
    dragImage.style.borderRadius = '1rem'
    dragImage.style.background = 'rgba(255, 255, 255, 0.98)'
    dragImage.style.backdropFilter = 'blur(10px)'
    dragImage.classList.add('drag-preview')

    document.body.appendChild(dragImage)
    event.dataTransfer.setDragImage(dragImage, offsetX, offsetY)

    // Update drag image position to follow cursor
    const updateDragImage = (e) => {
      if (dragImage && document.body.contains(dragImage)) {
        dragImage.style.top = (e.clientY - offsetY) + 'px'
        dragImage.style.left = (e.clientX - offsetX) + 'px'
      }
    }

    // Clean up drag image after drag ends
    const cleanup = () => {
      if (document.body.contains(dragImage)) {
        document.body.removeChild(dragImage)
      }
      document.removeEventListener('drag', updateDragImage)
      document.removeEventListener('dragend', cleanup)
    }

    // Follow cursor during drag
    document.addEventListener('drag', updateDragImage)
    document.addEventListener('dragend', cleanup, { once: true })

    // Add global drag styles and haptic feedback
    document.body.classList.add('dragging-active')

    // Add visual feedback to the source column
    const sourceColumn = document.querySelector(`[data-column-id="${columnId}"]`)
    if (sourceColumn) {
      sourceColumn.style.opacity = '0.7'
    }

    // Haptic feedback for mobile devices
    if (navigator.vibrate) {
      navigator.vibrate(50)
    }
  }

  const handleDragOver = (columnId, event) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'

    if (draggedOverColumnId !== columnId) {
      setDraggedOverColumnId(columnId)
    }
  }

  const handleDragLeave = (columnId, event) => {
    // Use a timeout to prevent flickering when moving between child elements
    setTimeout(() => {
      if (draggedOverColumnId === columnId && !isElementHovered(event.relatedTarget, columnId)) {
        setDraggedOverColumnId(null)
      }
    }, 50)
  }

  const isElementHovered = (element, columnId) => {
    while (element) {
      if (element.dataset && element.dataset.columnId === columnId) {
        return true
      }
      element = element.parentElement
    }
    return false
  }

  const handleDrop = async (destinationColumnId, event) => {
    event.preventDefault()

    if (!draggedTaskId || !sourceColumnId || isUpdatingOrder) {
      resetDragState()
      return
    }

    if (destinationColumnId === sourceColumnId) {
      resetDragState()
      return
    }

    // Set updating state to prevent multiple operations
    setIsUpdatingOrder(true)

    // Add drop success animation
    const dropTarget = event.currentTarget
    dropTarget.style.animation = 'none'
    setTimeout(() => {
      dropTarget.style.animation = 'dropZoneGlow 0.6s ease-out'
    }, 10)

    // Haptic feedback for successful drop
    if (navigator.vibrate) {
      navigator.vibrate([30, 50, 30])
    }

    // Extract order ID from task ID (format: "order-{orderId}")
    const orderId = draggedTaskId.startsWith('order-') ? draggedTaskId.replace('order-', '') : draggedTaskId

    try {
      // Update order's production stage in the backend
      const response = await fetch(`${BASE_API_URL}/api/orders/${orderId}/update-production-stage`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          production_stage_id: parseInt(destinationColumnId)
        })
      })

      if (!response.ok) {
        throw new Error('Failed to update order production stage')
      }

      // Update local state only after successful API call
      setColumns((previousColumns) => {
        const sourceColumn = previousColumns.find((column) => column.id === sourceColumnId)
        if (!sourceColumn) return previousColumns

        const taskToMove = sourceColumn.tasks.find((task) => task.id === draggedTaskId)
        if (!taskToMove) return previousColumns

        return previousColumns.map((column) => {
          if (column.id === sourceColumnId) {
            return { ...column, tasks: column.tasks.filter((task) => task.id !== draggedTaskId) }
          }
          if (column.id === destinationColumnId) {
            return { ...column, tasks: [...column.tasks, taskToMove] }
          }
          return column
        })
      })

      // Emit real-time update event to other clients
      const orderUpdateData = {
        orderId: orderId,
        oldStageId: sourceColumnId,
        newStageId: destinationColumnId,
        updatedBy: 'current_user', // In a real app, get from auth context
        timestamp: new Date().toISOString()
      }

      // Emit via WebSocket if connected

      // Show success notification
      const destinationStageName = columns.find(col => col.id === destinationColumnId)?.title || 'new stage'
      toast.success(`Order moved to "${destinationStageName}" successfully!`, {
        icon: '✅',
        position: 'top-right',
        autoClose: 3000,
      })

      // Update local state immediately
      setOrders((prevOrders) => {
        return prevOrders.map((order) => {
          if (order.id === draggedTaskId.replace('order-', '')) {
            return {
              ...order,
              production_stage_id: parseInt(destinationColumnId)
            }
          }
          return order
        })
      })

      // Emit socket event to other clients
      if (socketRef.current && socketRef.current.connected) {
        const orderId = draggedTaskId.replace('order-', '')
        const eventData = {
          orderId: parseInt(orderId),
          oldStageId: sourceColumnId,
          newStageId: parseInt(destinationColumnId),
          updatedBy: 'Current User',
        }
        console.log('📡 Emitting drag order-moved event:', eventData)
        socketRef.current.emit('order-moved', eventData)
      }

      // Add success animation to the destination column
      const destinationColumn = document.querySelector(`[data-column-id="${destinationColumnId}"]`)
      if (destinationColumn) {
        destinationColumn.style.animation = 'none'
        setTimeout(() => {
          destinationColumn.style.animation = 'successPulse 0.8s ease-out'
        }, 10)
      }

      // Refresh orders data to ensure consistency
      fetchOrders()

    } catch (error) {
      console.error('Error updating order production stage:', error)

      // Show error notification
      toast.error(`Failed to move order: ${error.message || 'Unknown error occurred'}`, {
        icon: '❌',
        position: 'top-right',
        autoClose: 5000,
      })

    } finally {
      // Always reset the updating state
      setIsUpdatingOrder(false)
      resetDragState()
    }

    resetDragState()
  }

  // New action handlers
  const handleMoveToNextStage = async (task, currentColumnId) => {
    if (isUpdatingOrder) return

    // Find current column and get next stage
    const currentColumnIndex = columns.findIndex(col => col.id === currentColumnId)
    if (currentColumnIndex === -1 || currentColumnIndex >= columns.length - 1) {
      toast.info('Already at the final stage', { icon: 'ℹ️', duration: 3000 })
      return
    }

    const nextColumn = columns[currentColumnIndex + 1]
    await performStageMove(task, currentColumnId, nextColumn.id, `moved to "${nextColumn.title}"`)
  }

  const handleMoveToPreviousStage = async (task, currentColumnId) => {
    if (isUpdatingOrder) return

    // Find current column and get previous stage
    const currentColumnIndex = columns.findIndex(col => col.id === currentColumnId)
    if (currentColumnIndex <= 0) {
      toast.info('Already at the first stage', { icon: 'ℹ️', duration: 3000 })
      return
    }

    const previousColumn = columns[currentColumnIndex - 1]
    await performStageMove(task, currentColumnId, previousColumn.id, `moved to "${previousColumn.title}"`)
  }

  const handleCloneOrder = async (task, currentColumnId) => {
    if (isUpdatingOrder) return

    setIsUpdatingOrder(true)

    try {
      const orderId = task.id.startsWith('order-') ? task.id.replace('order-', '') : task.id

      // First, get the original order data
      const response = await fetch(`${BASE_API_URL}/api/orders/${orderId}`, {
        headers: getAuthHeaders(),
      })

      if (!response.ok) throw new Error('Failed to fetch order for cloning')

      const result = await response.json()
      if (!result.success) throw new Error('Failed to get order data')

      const originalOrder = result.data

      // Create clone data (remove id and timestamps)
      const cloneData = {
        customer_id: originalOrder.customer_id,
        sales_person_id: originalOrder.sales_person_id,
        order_source: originalOrder.order_source,
        production_stage_id: originalOrder.production_stage_id,
        status: 'pending', // Reset status for cloned order
        delivery_date: originalOrder.delivery_date,
        notes: `Cloned from Order #${orderId} - ${originalOrder.notes || ''}`,
        order_items: originalOrder.orderItems ? originalOrder.orderItems.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
        })) : [],
      }

      // Create the cloned order
      const cloneResponse = await fetch(`${BASE_API_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(cloneData),
      })

      if (!cloneResponse.ok) {
        const errorData = await cloneResponse.json()
        throw new Error(errorData.message || 'Failed to clone order')
      }

      const cloneResult = await cloneResponse.json()

      if (cloneResult.success) {
        const newOrder = cloneResult.data

        // Update local state immediately
        setOrders(prevOrders => [...prevOrders, newOrder])

        // Emit socket event to notify other users about the new order
        if (socketRef.current && socketRef.current.connected) {
          const eventData = {
            orderId: newOrder.id,
            orderData: newOrder,
            action: 'created',
            createdBy: 'Current User',
          }
          console.log('📡 Emitting order-created event:', eventData)
          socketRef.current.emit('order-created', eventData)
        }

        toast.success(`Order cloned successfully!`, {
          icon: '📋',
          position: 'top-right',
          autoClose: 3000,
        })
      }
    } catch (error) {
      console.error('Error cloning order:', error)
      toast.error(`Failed to clone order: ${error.message}`, {
        icon: '❌',
        position: 'top-right',
        autoClose: 5000,
      })
    } finally {
      setIsUpdatingOrder(false)
    }
  }

  // Helper function for stage moves
  const performStageMove = async (task, fromColumnId, toColumnId, actionMessage) => {
    setIsUpdatingOrder(true)

    const orderId = task.id.startsWith('order-') ? task.id.replace('order-', '') : task.id
    console.log(`🔄 Moving order ${orderId} from stage ${fromColumnId} to ${toColumnId}`)

    try {
      console.log('📡 Calling API:', `${BASE_API_URL}/api/orders/${orderId}/update-production-stage`)
      const response = await fetch(`${BASE_API_URL}/api/orders/${orderId}/update-production-stage`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          production_stage_id: parseInt(toColumnId)
        })
      })

      console.log('📡 API Response status:', response.status)

      if (!response.ok) {
        const errorData = await response.json()
        console.error('❌ API Error:', errorData)
        throw new Error(errorData.message || 'Failed to update order production stage')
      }

      const result = await response.json()
      console.log('✅ API Success result:', result)

      if (result.success) {
        console.log('🔄 API call successful, updating local state and emitting socket event...')

        // Update local state immediately for current user
        setOrders((prevOrders) => {
          return prevOrders.map((order) => {
            if (order.id === parseInt(orderId)) {
              return {
                ...order,
                production_stage_id: parseInt(toColumnId)
              }
            }
            return order
          })
        })

        // Emit socket event to other clients
        if (socketRef.current && socketRef.current.connected) {
          const eventData = {
            orderId: parseInt(orderId),
            oldStageId: columns.find(col => col.tasks.some(task => task.id === `order-${orderId}`))?.id,
            newStageId: parseInt(toColumnId),
            updatedBy: 'Current User',
          }
          console.log('📡 Emitting order-moved event:', eventData)
          socketRef.current.emit('order-moved', eventData)
        }

        const destinationColumn = columns.find(col => col.id === toColumnId)
        const destinationName = destinationColumn?.title || 'new stage'

        toast.success(`Order ${actionMessage} successfully!`, {
          icon: '✅',
          position: 'top-right',
          autoClose: 3000,
        })

        // Add success animation
        const destinationColumnElement = document.querySelector(`[data-column-id="${toColumnId}"]`)
        if (destinationColumnElement) {
          destinationColumnElement.style.animation = 'none'
          setTimeout(() => {
            destinationColumnElement.style.animation = 'successPulse 0.8s ease-out'
          }, 10)
        }
      }
    } catch (error) {
      console.error('💥 Error updating order production stage:', error)
      toast.error(`Failed to move order: ${error.message || 'Unknown error occurred'}`, {
        icon: '❌',
        position: 'top-right',
        autoClose: 5000,
      })
    } finally {
      setIsUpdatingOrder(false)
    }
  }

  const handleDragEnd = () => {
    resetDragState()
  }

  const resetDragState = () => {
    // Clean up drag preview
    const dragPreview = document.getElementById('drag-preview-element')
    if (dragPreview && document.body.contains(dragPreview)) {
      document.body.removeChild(dragPreview)
    }

    // Clean up visual feedback
    const allColumns = document.querySelectorAll('[data-column-id]')
    allColumns.forEach(column => {
      column.style.opacity = '1'
      column.style.animation = 'none'
    })

    setDraggedTaskId(null)
    setSourceColumnId(null)
    setDraggedOverColumnId(null)
    setIsDragging(false)
    setIsUpdatingOrder(false)

    // Remove global drag styles
    document.body.classList.remove('dragging-active')
  }

  // Handle keyboard events for accessibility
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (isDragging && event.key === 'Escape') {
        // Clean up any drag preview
        const dragPreview = document.getElementById('drag-preview-element')
        if (dragPreview && document.body.contains(dragPreview)) {
          document.body.removeChild(dragPreview)
        }
        resetDragState()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isDragging])

  // Touch support for mobile devices
  const [touchStart, setTouchStart] = useState(null)

  const handleTouchStart = (taskId, columnId, event) => {
    const touch = event.touches[0]
    setTouchStart({
      taskId,
      columnId,
      x: touch.clientX,
      y: touch.clientY
    })
  }

  const handleTouchMove = (event) => {
    if (!touchStart) return

    const touch = event.touches[0]
    const deltaX = touch.clientX - touchStart.x
    const deltaY = touch.clientY - touchStart.y
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)

    // Start dragging if moved more than 10px
    if (distance > 10 && !isDragging) {
      // Create a synthetic drag event
      const syntheticEvent = {
        dataTransfer: {
          effectAllowed: 'move',
          setData: () => {},
          setDragImage: () => {}
        },
        target: event.target,
        clientX: touch.clientX,
        clientY: touch.clientY
      }
      handleDragStart(touchStart.taskId, touchStart.columnId, syntheticEvent)
    }
  }

  const handleTouchEnd = (event) => {
    if (isDragging) {
      // Find the drop target
      const touch = event.changedTouches[0]
      const elementAtPoint = document.elementFromPoint(touch.clientX, touch.clientY)
      const dropZone = elementAtPoint?.closest('[data-column-id]')

      if (dropZone) {
        const columnId = dropZone.dataset.columnId
        const syntheticEvent = { preventDefault: () => {}, currentTarget: dropZone }
        handleDrop(columnId, syntheticEvent)
      } else {
        resetDragState()
      }
    }
    setTouchStart(null)
  }

  // Show loading state while fetching stages and orders
  if (isLoadingStages || isLoadingOrders) {
    return (
      <section style={{ padding: '0 0 2rem' }}>
        <div
          className="card animate-fade-in-up"
          style={{
            marginBottom: '2rem',
            padding: '2rem',
            background: 'var(--gradient-surface)',
            border: '1px solid rgba(255, 255, 255, 0.9)',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <FiLoader size={24} className="animate-spin" />
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--gray-800)' }}>
              Loading Kanban Board
            </div>
          </div>
          <p style={{ color: 'var(--gray-600)', fontSize: '1rem' }}>
            Fetching production stages and orders from the server...
          </p>
        </div>
      </section>
    )
  }

  return (
    <section style={{ padding: '0 0 1.5rem' }}>
      {/* Custom animations */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes successPulse {
            0% { box-shadow: var(--shadow-lg), 0 0 0 0 rgba(34, 197, 94, 0.4); }
            50% { box-shadow: var(--shadow-xl), 0 0 0 8px rgba(34, 197, 94, 0); }
            100% { box-shadow: var(--shadow-lg); }
          }
          @keyframes dropZoneGlow {
            0% { box-shadow: var(--shadow-xl), 0 0 0 4px rgba(59, 130, 246, 0.1); }
            50% { box-shadow: var(--shadow-xl), 0 0 0 8px rgba(59, 130, 246, 0.2); }
            100% { box-shadow: var(--shadow-lg); }
          }
        `
      }} />

      {/* Header Section */}
      <div
        className="card animate-fade-in-up"
        style={{
          marginBottom: '1.5rem',
          padding: '1.5rem',
          background: 'var(--gradient-surface)',
          border: '1px solid rgba(255, 255, 255, 0.9)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '2rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '280px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <div
                style={{
                  width: '3rem',
                  height: '3rem',
                  background: 'var(--gradient-primary)',
                  borderRadius: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'var(--shadow-md)',
                }}
              >
                <FiBarChart2 size={20} color="white" />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                  <h1 style={{ margin: 0, fontSize: '2rem', color: 'var(--gray-900)', fontWeight: 800 }}>
                    Kanban Board
                  </h1>
                  {isUpdatingOrder && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--primary-600)' }}>
                      <FiLoader size={18} className="animate-spin" />
                      <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Updating Order...</span>
                    </div>
                  )}
                </div>
                <p style={{ margin: '0.25rem 0 0', color: 'var(--gray-600)', fontSize: '0.95rem', fontWeight: 500 }}>
                  Production tracking made simple. Drag orders across production stages to update progress.
                </p>
              </div>
            </div>

            {/* Real-time Status Indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: realTimeStatus === 'connected' ? '#10b981' :
                             realTimeStatus === 'polling' ? '#f59e0b' : '#ef4444',
                  animation: realTimeStatus === 'connecting' ? 'pulse 2s infinite' : 'none',
                }}
              />
              <span
                style={{
                  fontSize: '0.8rem',
                  color: 'var(--gray-500)',
                  fontWeight: 500
                }}
                title={realTimeStatus === 'disconnected' ? 'WebSocket runs with npm run dev (port 3001). If connection lost, restart the dev server.' : ''}
              >
                {realTimeStatus === 'connected' && '🟢 Live updates active'}
                {realTimeStatus === 'connecting' && '🔵 Connecting to server...'}
                {realTimeStatus === 'disconnected' && '🔴 Connection lost'}
              </span>
              {realTimeStatus === 'disconnected' && (
                <span style={{ fontSize: '0.7rem', color: 'var(--gray-400)', marginLeft: '0.25rem' }} title="Restart npm run dev to reconnect">
                  (restart npm run dev to reconnect)
                </span>
              )}
            </div>
          </div>

          {/* Stats Cards */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div
              style={{
                background: 'white',
                borderRadius: '0.75rem',
                padding: '0.75rem',
                boxShadow: 'var(--shadow-sm)',
                border: '1px solid var(--gray-100)',
                minWidth: '100px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-900)' }}>{stats.total}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--gray-500)', fontWeight: 600 }}>Total Orders</div>
            </div>
            <div
              style={{
                background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
                borderRadius: '0.75rem',
                padding: '0.75rem',
                boxShadow: 'var(--shadow-sm)',
                border: '1px solid #bbf7d0',
                minWidth: '100px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#16a34a' }}>{stats.completed}</div>
              <div style={{ fontSize: '0.7rem', color: '#15803d', fontWeight: 600 }}>Completed</div>
            </div>
          </div>
        </div>
      </div>

      {/* Kanban Columns - single row with horizontal scroll, scrollbar on top */}
      <div
        style={{
          overflowX: 'auto',
          overflowY: 'hidden',
          paddingTop: '0.5rem',
          paddingBottom: '0',
          WebkitOverflowScrolling: 'touch',
          transform: 'scaleY(-1)',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'nowrap',
            gap: '1rem',
            alignItems: 'flex-start',
            transform: 'scaleY(-1)',
          }}
        >
        {columns.map((column, columnIndex) => {
          const IconComponent = column.icon
          const isDraggedOver = draggedOverColumnId === column.id
          const taskCount = column.tasks.length

          return (
            <div
              key={column.id}
              data-column-id={column.id}
              onDragOver={(event) => handleDragOver(column.id, event)}
              onDragLeave={(event) => handleDragLeave(column.id, event)}
              onDrop={(event) => handleDrop(column.id, event)}
              style={{
                flexShrink: 0,
                minWidth: '280px',
                width: '280px',
                background: 'white',
                border: `3px solid ${column.accent}`,
                borderRadius: '0.75rem',
                minHeight: '350px',
                boxShadow: isDraggedOver ? 'var(--shadow-xl), 0 0 0 4px rgba(59, 130, 246, 0.1)' : 'var(--shadow-lg)',
                padding: '0.75rem',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: isDraggedOver ? 'scale(1.02)' : 'scale(1)',
                animation: `fadeInUp 0.6s ease-out ${columnIndex * 0.1}s both`,
                position: 'relative',
              }}
            >
              {/* Drop zone indicator */}
              {isDraggedOver && (
                <div
                  style={{
                    position: 'absolute',
                    top: '10px',
                    left: '10px',
                    right: '10px',
                    bottom: '10px',
                    border: `2px dashed ${column.accent}`,
                    borderRadius: '1rem',
                    background: 'rgba(255, 255, 255, 0.1)',
                    pointerEvents: 'none',
                    zIndex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <div
                    style={{
                      background: column.accent,
                      color: 'white',
                      padding: '0.5rem 1rem',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                    }}
                  >
                    Drop here
                  </div>
                </div>
              )}
              {/* Column Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '0.75rem',
                  padding: '0.25rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div
                    style={{
                      width: '2rem',
                      height: '2rem',
                      background: column.accent,
                      borderRadius: '0.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <IconComponent size={14} color="white" />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <h3 style={{ margin: 0, color: 'var(--gray-800)', fontSize: '1rem', fontWeight: 700 }}>
                        {column.title}
                      </h3>
                      {isUpdatingOrder && draggedOverColumnId === column.id && (
                        <FiLoader size={12} className="animate-spin" style={{ color: 'var(--primary-600)' }} />
                      )}
                    </div>
                    <p style={{ margin: '0.125rem 0 0', color: 'var(--gray-500)', fontSize: '0.7rem', fontWeight: 500 }}>
                      {taskCount} {taskCount === 1 ? 'order' : 'orders'}
                      {isUpdatingOrder && draggedOverColumnId === column.id && ' (updating...)'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Tasks */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {column.tasks.map((task, taskIndex) => {
                  const isThisCardDragging = draggedTaskId === task.id
                  const assigneeColor = getAssigneeColor(task.assignee)

                  return (
                    <article
                      key={task.id}
                      draggable
                      onDragStart={(event) => handleDragStart(task.id, column.id, event)}
                      onDragEnd={handleDragEnd}
                      onTouchStart={(event) => handleTouchStart(task.id, column.id, event)}
                      onTouchMove={handleTouchMove}
                      onTouchEnd={handleTouchEnd}
                      style={{
                        background: 'white',
                        borderRadius: '0.5rem',
                        border: '1px solid var(--gray-100)',
                        boxShadow: 'var(--shadow-sm)',
                        padding: '0.75rem',
                        cursor: isThisCardDragging ? 'grabbing' : isUpdatingOrder ? 'not-allowed' : 'grab',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        opacity: isThisCardDragging ? 0 : isUpdatingOrder && task.id === draggedTaskId ? 0.6 : 1,
                        transform: isThisCardDragging ? 'rotate(0deg) scale(1)' : 'rotate(0deg) scale(1)',
                        filter: isThisCardDragging ? 'none' : 'none',
                        animation: `scaleIn 0.4s ease-out ${taskIndex * 0.05}s both`,
                        userSelect: 'none',
                        position: 'relative',
                        visibility: isThisCardDragging ? 'hidden' : 'visible',
                      }}
                      onMouseEnter={(e) => {
                        if (!isThisCardDragging) {
                          e.currentTarget.style.boxShadow = 'var(--shadow-lg)'
                          e.currentTarget.style.transform = 'translateY(-3px) scale(1.01)'
                          e.currentTarget.style.borderColor = 'var(--gray-200)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isThisCardDragging) {
                          e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
                          e.currentTarget.style.transform = 'translateY(0) scale(1)'
                          e.currentTarget.style.borderColor = 'var(--gray-100)'
                        }
                      }}
                    >
                      {/* Loading Overlay */}
                      {isUpdatingOrder && task.id === draggedTaskId && (
                        <div
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            background: 'rgba(255, 255, 255, 0.9)',
                            borderRadius: '0.5rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 10,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-600)' }}>
                            <FiLoader size={16} className="animate-spin" />
                            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Updating...</span>
                          </div>
                        </div>
                      )}

                      {/* Top right: Edit link + Drag handle */}
                      <div
                        style={{
                          position: 'absolute',
                          top: '0.5rem',
                          right: '0.5rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                        }}
                      >
                        <Link
                          to={`/orders/${task.orderId}/edit`}
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '0.25rem',
                            color: 'var(--primary-600)',
                            borderRadius: '0.25rem',
                            transition: 'all 0.2s ease',
                            textDecoration: 'none',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'var(--primary-50)'
                            e.currentTarget.style.color = 'var(--primary-700)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent'
                            e.currentTarget.style.color = 'var(--primary-600)'
                          }}
                          title="Edit order"
                        >
                          <FiEdit size={16} />
                        </Link>
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '2px',
                            opacity: isUpdatingOrder && task.id === draggedTaskId ? 0 : 0.4,
                            pointerEvents: 'none',
                          }}
                        >
                          <div style={{ width: '12px', height: '2px', background: 'var(--gray-400)', borderRadius: '1px' }} />
                          <div style={{ width: '12px', height: '2px', background: 'var(--gray-400)', borderRadius: '1px' }} />
                          <div style={{ width: '8px', height: '2px', background: 'var(--gray-400)', borderRadius: '1px' }} />
                        </div>
                      </div>

                      {/* Order Title */}
                      <h4
                        style={{
                          margin: '0 0 0.25rem 0',
                          color: 'var(--gray-900)',
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          lineHeight: 1.3,
                        }}
                      >
                        {task.title}
                      </h4>

                      {/* Customer Name */}
                      <div style={{ marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--gray-700)', fontWeight: 500 }}>
                        {task.customer}
                      </div>

                      {/* Payment Status and Channel of Origin */}
                      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.25rem', alignItems: 'center' }}>
                        {/* Payment Status Badge */}
                        <div
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            padding: '0.2rem 0.5rem',
                            borderRadius: '9999px',
                            background: getPaymentStatusStyle(task.paymentStatus).background,
                            color: getPaymentStatusStyle(task.paymentStatus).color,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                          }}
                        >
                          • {getPaymentStatusStyle(task.paymentStatus).label}
                        </div>

                        {/* Channel of Origin */}
                        <div style={{ fontSize: '0.7rem', color: 'var(--gray-600)', fontWeight: 500 }}>
                          • {task.orderSource || 'Unknown'}
                        </div>
                      </div>

                      {/* Order Total */}
                      <div style={{ marginBottom: '0.25rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary-600)' }}>
                        ${parseFloat(task.totalAmount).toFixed(2)}
                      </div>

                      {/* Delivery Date */}
                      {task.deliveryDate && (
                        <div style={{ marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--gray-600)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <FiClock size={11} />
                          {new Date(task.deliveryDate).toLocaleDateString()}
                        </div>
                      )}

                      {/* Tags */}
                      {task.tags && task.tags.length > 0 && (
                        <div style={{ display: 'flex', gap: '0.375rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                          {task.tags.map((tag) => (
                            <span
                              key={tag}
                              style={{
                                fontSize: '0.7rem',
                                fontWeight: 600,
                                background: tag === 'completed' ? '#dcfce7' : tag === 'pending' ? '#fef3c7' : 'var(--gray-100)',
                                color: tag === 'completed' ? '#166534' : tag === 'pending' ? '#92400e' : 'var(--gray-600)',
                                padding: '0.2rem 0.5rem',
                                borderRadius: '9999px',
                                textTransform: 'uppercase',
                                letterSpacing: '0.025em',
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Order Items Count */}
                      {task.orderItems && task.orderItems.length > 0 && (
                        <div style={{ marginBottom: '0.75rem', fontSize: '0.8rem', color: 'var(--gray-600)' }}>
                          {task.orderItems.length} item{task.orderItems.length !== 1 ? 's' : ''}
                        </div>
                      )}

                      {/* File Attachments Count */}
                      {task.orderFiles && task.orderFiles.length > 0 && (
                        <div style={{ marginBottom: '0.75rem', fontSize: '0.8rem', color: 'var(--gray-600)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <FiPaperclip size={12} />
                          {task.orderFiles.length} file{task.orderFiles.length !== 1 ? 's' : ''}
                        </div>
                      )}

                      {/* Task Footer */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                        {/* Assignee */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div
                            style={{
                              width: '1.75rem',
                              height: '1.75rem',
                              background: assigneeColor,
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              color: 'white',
                              boxShadow: 'var(--shadow-sm)',
                            }}
                          >
                            {getAssigneeInitials(task.assignee)}
                          </div>
                          <span style={{ fontSize: '0.8rem', color: 'var(--gray-600)', fontWeight: 500 }}>
                            {task.assignee}
                          </span>
                        </div>
                      </div>

                      {/* Created Date */}
                      {task.dueDate && (
                        <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                          <FiClock size={12} color="var(--gray-400)" />
                          <span style={{ fontSize: '0.75rem', color: 'var(--gray-500)', fontWeight: 500 }}>
                            Created {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div style={{
                        marginTop: '0.75rem',
                        display: 'flex',
                        gap: '0.25rem',
                        justifyContent: 'flex-end'
                      }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleMoveToPreviousStage(task, column.id)
                          }}
                          disabled={isUpdatingOrder}
                          style={{
                            padding: '0.25rem',
                            background: 'var(--gray-100)',
                            border: '1px solid var(--gray-200)',
                            borderRadius: '0.25rem',
                            cursor: isUpdatingOrder ? 'not-allowed' : 'pointer',
                            opacity: isUpdatingOrder ? 0.5 : 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s ease',
                          }}
                          title="Move to previous stage"
                          onMouseEnter={(e) => {
                            if (!isUpdatingOrder) {
                              e.target.style.background = 'var(--gray-200)'
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!isUpdatingOrder) {
                              e.target.style.background = 'var(--gray-100)'
                            }
                          }}
                        >
                          <FiChevronLeft size={12} />
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleCloneOrder(task, column.id)
                          }}
                          disabled={isUpdatingOrder}
                          style={{
                            padding: '0.25rem',
                            background: 'var(--primary-50)',
                            border: '1px solid var(--primary-200)',
                            borderRadius: '0.25rem',
                            cursor: isUpdatingOrder ? 'not-allowed' : 'pointer',
                            opacity: isUpdatingOrder ? 0.5 : 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s ease',
                          }}
                          title="Clone order"
                          onMouseEnter={(e) => {
                            if (!isUpdatingOrder) {
                              e.target.style.background = 'var(--primary-100)'
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!isUpdatingOrder) {
                              e.target.style.background = 'var(--primary-50)'
                            }
                          }}
                        >
                          <FiCopy size={12} color="var(--primary-600)" />
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleMoveToNextStage(task, column.id)
                          }}
                          disabled={isUpdatingOrder}
                          style={{
                            padding: '0.25rem',
                            background: '#f0fdf4',
                            border: '1px solid #bbf7d0',
                            borderRadius: '0.25rem',
                            cursor: isUpdatingOrder ? 'not-allowed' : 'pointer',
                            opacity: isUpdatingOrder ? 0.5 : 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s ease',
                          }}
                          title="Move to next stage"
                          onMouseEnter={(e) => {
                            if (!isUpdatingOrder) {
                              e.target.style.background = '#dcfce7'
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!isUpdatingOrder) {
                              e.target.style.background = '#f0fdf4'
                            }
                          }}
                        >
                          <FiChevronRight size={12} color="#16a34a" />
                        </button>
                      </div>
                    </article>

                  )
                })}
              </div>
            </div>
          )
        })}
        </div>
      </div>
    </section>
  )
}

export default KanbanBoard
