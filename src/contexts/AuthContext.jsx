import { createContext, useContext, useState, useEffect } from 'react'
import { BASE_API_URL } from '../constants/api'

const AuthContext = createContext()

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Check for existing token on app load
  useEffect(() => {
    const token = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')

    if (token && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser)
        setUser(parsedUser)
        setIsAuthenticated(true)

        // Verify token is still valid
        verifyToken(token)
      } catch (error) {
        console.error('Error parsing stored user:', error)
        logout()
      }
    }

    setIsLoading(false)
  }, [])

  const verifyToken = async (token) => {
    try {
      const response = await fetch(`${BASE_API_URL}/api/user`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        }
      })

      if (!response.ok) {
        throw new Error('Token invalid')
      }

      const result = await response.json()
      if (result.success) {
        setUser(result.data)
        setIsAuthenticated(true)
      }
    } catch (error) {
      console.error('Token verification failed:', error)
      logout()
    }
  }

  const login = (userData) => {
    setUser(userData)
    setIsAuthenticated(true)
  }

  const logout = async () => {
    try {
      const token = localStorage.getItem('token')
      if (token) {
        await fetch(`${BASE_API_URL}/api/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
          }
        })
      }
    } catch (error) {
      console.error('Logout error:', error)
    }

    // Clear local storage
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    // Reset state
    setUser(null)
    setIsAuthenticated(false)
  }

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token')
    return {
      'Authorization': token ? `Bearer ${token}` : '',
      'Accept': 'application/json',
    }
  }

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    getAuthHeaders,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}