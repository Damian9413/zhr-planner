import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { LoginResponse } from '../api/types'
import { AuthContext } from './AuthContext'
import { clearSession, createSession, loadSession, saveSession, type Session } from './session'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(loadSession)

  const signIn = useCallback((response: LoginResponse, email: string) => {
    const next = createSession(response, email)
    saveSession(next)
    setSession(next)
  }, [])

  const signOut = useCallback(() => {
    clearSession()
    setSession(null)
  }, [])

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
