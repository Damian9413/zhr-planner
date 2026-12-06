import { createContext, useContext } from 'react'
import type { LoginResponse } from '../api/types'
import type { Session } from './session'

export type AuthValue = {
  session: Session | null
  signIn: (response: LoginResponse, email: string) => void
  signOut: () => void
}

export const AuthContext = createContext<AuthValue | null>(null)

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
