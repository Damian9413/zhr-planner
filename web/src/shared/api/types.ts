export type UserRole = 'Druzynowy' | 'KomendaHufca' | 'KomendantChoragwi'

export type LoginResponse = {
  token: string
  role: UserRole
  expiresAt: string
}
