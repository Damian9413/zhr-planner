import { Navigate, Outlet } from 'react-router'
import { canManageAccounts } from '../access/accountAccess'
import { useAuth } from './AuthContext'

// troops and users pages are only for komenda and komendant, the api answers 403 anyway
export function RequireAccountManager() {
  const { session } = useAuth()
  if (!session || !canManageAccounts(session.role)) return <Navigate to="/" replace />
  return <Outlet />
}
