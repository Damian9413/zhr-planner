import type { UserRole } from '../api/types'

// mirrors UsersController and POST /api/troops, the backend still decides
export function canManageAccounts(role: UserRole) {
  return role === 'KomendaHufca' || role === 'KomendantChoragwi'
}

// a new account is a druzynowy without a troop until komenda gives it one
export function isWaitingForTroop(account: { role: UserRole; troopId: number | null }) {
  return account.role === 'Druzynowy' && account.troopId === null
}

// mirrors UserAdminRules.PlaceFitsRole: which place field the role needs
export function placeForRole(role: UserRole): 'troop' | 'hufiec' | 'none' {
  if (role === 'Druzynowy') return 'troop'
  if (role === 'KomendaHufca') return 'hufiec'
  return 'none'
}
