import type { UserRole } from '../shared/api/types'

export type NavItem = {
  to: string
  label: string
  icon: string
}

// one menu per role so the shell has no role checks
export const navigation: Record<UserRole, NavItem[]> = {
  Druzynowy: [{ to: '/', label: 'Moje plany', icon: 'folder_open' }],
  KomendaHufca: [{ to: '/', label: 'Plany hufca', icon: 'folder_open' }],
  KomendantChoragwi: [{ to: '/', label: 'Wszystkie plany', icon: 'folder_open' }],
}
