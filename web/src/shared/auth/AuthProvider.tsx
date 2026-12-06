import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { LoginResponse } from '../api/types'
import { AuthContext } from './AuthContext'
import { clearSession, createSession, loadSession, saveSession, type Session } from './session'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null>(loadSession)

  // drop cached data so the next user never sees it
  const signIn = useCallback(
    (response: LoginResponse, email: string) => {
      const next = createSession(response, email)
      queryClient.clear()
      saveSession(next)
      setSession(next)
    },
    [queryClient],
  )

  const signOut = useCallback(() => {
    clearSession()
    queryClient.clear()
    setSession(null)
  }, [queryClient])

  // log out when the token expires during work
  useEffect(() => {
    if (!session) return
    const msLeft = new Date(session.expiresAt).getTime() - Date.now()
    const timer = setTimeout(signOut, Math.max(msLeft, 0))
    return () => clearTimeout(timer)
  }, [session, signOut])

  const value = useMemo(() => ({ session, signIn, signOut }), [session, signIn, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
