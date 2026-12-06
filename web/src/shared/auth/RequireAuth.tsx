import { Navigate, Outlet } from 'react-router'
import { useAuth } from './AuthContext'

export function RequireAuth() {
  const { session } = useAuth()
  if (!session) return <Navigate to="/logowanie" replace />
  return <Outlet />
}
