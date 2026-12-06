import type { LoginResponse, UserRole } from '../api/types'

export type Session = {
  token: string
  role: UserRole
  expiresAt: string
  email: string
  userId: number | null
  troopId: number | null
  hufiecId: number | null
}

const STORAGE_KEY = 'zhrplanner.session'
const USER_ID_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'
const ROLES: UserRole[] = ['Druzynowy', 'KomendaHufca', 'KomendantChoragwi']

// read the jwt payload without checking the signature
export function readTokenClaims(token: string): Record<string, unknown> {
  const payload = token.split('.')[1]
  if (!payload) return {}

  const base64 = payload.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(payload.length / 4) * 4, '=')
  try {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))
    const claims: unknown = JSON.parse(new TextDecoder().decode(bytes))
    return isRecord(claims) ? claims : {}
  } catch {
    return {}
  }
}

export function createSession(response: LoginResponse, email: string): Session {
  const claims = readTokenClaims(response.token)
  return {
    token: response.token,
    role: response.role,
    expiresAt: response.expiresAt,
    email,
    userId: toNumber(claims[USER_ID_CLAIM]),
    troopId: toNumber(claims.troopId),
    hufiecId: toNumber(claims.hufiecId),
  }
}

export function isExpired(session: Session, now = Date.now()) {
  return new Date(session.expiresAt).getTime() <= now
}

// stored text that is broken or expired gives no session
export function parseStoredSession(text: string | null, now = Date.now()): Session | null {
  if (!text) return null
  try {
    const value: unknown = JSON.parse(text)
    if (!isSession(value) || isExpired(value, now)) return null
    return value
  } catch {
    return null
  }
}

export function loadSession() {
  const session = parseStoredSession(localStorage.getItem(STORAGE_KEY))
  if (!session) localStorage.removeItem(STORAGE_KEY)
  return session
}

export function saveSession(session: Session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY)
}

function toNumber(value: unknown) {
  if (typeof value !== 'string' && typeof value !== 'number') return null
  const number = Number(value)
  return Number.isInteger(number) ? number : null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isSession(value: unknown): value is Session {
  if (!isRecord(value)) return false
  return (
    typeof value.token === 'string' &&
    typeof value.expiresAt === 'string' &&
    typeof value.email === 'string' &&
    ROLES.some((role) => role === value.role)
  )
}
