import { describe, expect, it } from 'vitest'
import { canManageAccounts, isWaitingForTroop, placeForRole } from './accountAccess'

describe('accountAccess', () => {
  it('lets only komenda and komendant manage accounts', () => {
    expect(canManageAccounts('Druzynowy')).toBe(false)
    expect(canManageAccounts('KomendaHufca')).toBe(true)
    expect(canManageAccounts('KomendantChoragwi')).toBe(true)
  })

  it('treats a druzynowy without a troop as waiting', () => {
    expect(isWaitingForTroop({ role: 'Druzynowy', troopId: null })).toBe(true)
    expect(isWaitingForTroop({ role: 'Druzynowy', troopId: 1 })).toBe(false)
    expect(isWaitingForTroop({ role: 'KomendantChoragwi', troopId: null })).toBe(false)
  })

  it('asks for the place the role needs', () => {
    expect(placeForRole('Druzynowy')).toBe('troop')
    expect(placeForRole('KomendaHufca')).toBe('hufiec')
    expect(placeForRole('KomendantChoragwi')).toBe('none')
  })
})
