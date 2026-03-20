// API Configuration Constants
export const BASE_API_URL = 'http://127.0.0.1:8000'

// WebSocket server URL (for Kanban real-time updates)
// Must match where websocket-server.js runs (default: port 3001)
export const WEBSOCKET_URL = 'http://127.0.0.1:3001'

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  LOGIN: '/api/login',
  LOGOUT: '/api/logout',
  USER: '/api/user',

  // Orders
  ORDERS: '/api/orders',

  // Customers
  CUSTOMERS: '/api/customers',

  // Add more endpoints as needed
  // PRODUCTS: '/api/products',
  // CATEGORIES: '/api/categories',
}