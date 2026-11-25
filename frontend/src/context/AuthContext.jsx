import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { authApi } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    const token = localStorage.getItem('gigar_token')
    const saved = localStorage.getItem('gigar_user')

    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }

    if (saved) {
      try {
        setUser(JSON.parse(saved))
      } catch {
        localStorage.removeItem('gigar_user')
      }
    }

    // Always verify the token against the backend to validate status & permissions
    authApi.me()
      .then(({ data }) => {
        if (!mounted) return
        if (data?.status === 'banned') {
          // Banned user
          localStorage.removeItem('gigar_token')
          localStorage.removeItem('gigar_user')
          setUser(null)
        } else {
          localStorage.setItem('gigar_user', JSON.stringify(data))
          setUser(data)
        }
      })
      .catch(() => {
        if (!mounted) return
        localStorage.removeItem('gigar_token')
        localStorage.removeItem('gigar_user')
        setUser(null)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  const login = async (username, password) => {
    const { data } = await authApi.login(username, password)
    localStorage.setItem('gigar_token', data.token)
    localStorage.setItem('gigar_user', JSON.stringify(data.user))
    setUser(data.user)
    return data
  }

  const logout = async () => {
    try { await authApi.logout() } catch {}
    localStorage.removeItem('gigar_token')
    localStorage.removeItem('gigar_user')
    setUser(null)
  }

  const value = useMemo(
    () => ({
      user,
      isAdmin: user?.role === 'admin',
      isStaff: user?.role === 'staff',
      canAccessAdmin: (user?.role === 'admin' || user?.role === 'staff') && user?.status === 'active',
      login,
      logout,
      loading,
    }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
