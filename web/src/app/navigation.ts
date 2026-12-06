import type { UserRole } from '../shared/api/types'

export type NavItem = {
  to: string
  label: string
  icon: string
  showsPlanCount?: boolean
}

const plans = (label: string): NavItem => ({ to: '/', label, icon: 'folder_open', showsPlanCount: true })
const troops: NavItem = { to: '/druzyny', label: 'Drużyny', icon: 'groups' }
const users: NavItem = { to: '/uzytkownicy', label: 'Użytkownicy', icon: 'manage_accounts' }

// one menu per role so the shell has no role checks
export const navigation: Record<UserRole, NavItem[]> = {
  Druzynowy: [plans('Moje plany')],
  KomendaHufca: [plans('Plany hufca'), troops, users],
  KomendantChoragwi: [plans('Wszystkie plany'), troops, users],
}
