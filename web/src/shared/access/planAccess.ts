import type { UserRole } from '../api/types'

// mirrors POST /api/workplans and the backend still decides
export function canCreatePlan(role: UserRole) {
  return role === 'Druzynowy'
}
