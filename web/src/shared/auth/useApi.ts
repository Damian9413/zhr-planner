import { useCallback } from 'react'
import { apiClient, type ApiOptions } from '../api/apiClient'
import { useAuth } from './AuthContext'

type CallOptions = Omit<ApiOptions, 'token' | 'onUnauthorized'>

// api calls with the session token and logout on 401
export function useApi() {
  const { session, signOut } = useAuth()
  const token = session?.token ?? null

  return useCallback(
    <T>(path: string, options: CallOptions = {}) => apiClient<T>(path, { ...options, token, onUnauthorized: signOut }),
    [token, signOut],
  )
}
