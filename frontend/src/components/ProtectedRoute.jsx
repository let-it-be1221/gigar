import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Loader from './Loader'

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, isAdmin, canAccessAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Loader fullscreen label="Checking credentials…" />

  if (!user || !canAccessAdmin) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/admin" replace />
  }

  return children
}
