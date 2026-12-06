import { useCallback } from 'react'
import { apiBlob, apiClient, type ApiOptions } from '../api/apiClient'
import { useAuth } from './AuthContext'

type CallOptions = Omit<ApiOptions, 'token' | 'onUnauthorized'>

function useSessionOptions() {
  const { session, signOut } = useAuth()
  return { token: session?.token ?? null, onUnauthorized: signOut }
}

// api calls with the session token and logout on 401
export function useApi() {
  const { token, onUnauthorized } = useSessionOptions()

  return useCallback(
    <T>(path: string, options: CallOptions = {}) => apiClient<T>(path, { ...options, token, onUnauthorized }),
    [token, onUnauthorized],
  )
}

// a file download needs the token too, so a plain link would not work
export function useApiBlob() {
  const { token, onUnauthorized } = useSessionOptions()

  return useCallback((path: string) => apiBlob(path, { token, onUnauthorized }), [token, onUnauthorized])
}
