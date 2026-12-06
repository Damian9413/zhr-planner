import { describe, expect, it } from 'vitest'
import { formToUserRequest, userSchema, type UserFormValues } from './schema'

const values: UserFormValues = { email: '', password: '', displayName: ' Jan ', role: 'Druzynowy', troopId: '3', hufiecId: '7' }

describe('user form', () => {
  it('sends only the place that fits the role', () => {
    expect(formToUserRequest(values)).toEqual({ displayName: 'Jan', role: 'Druzynowy', troopId: 3, hufiecId: null })
    expect(formToUserRequest({ ...values, role: 'KomendaHufca' })).toEqual({ displayName: 'Jan', role: 'KomendaHufca', troopId: null, hufiecId: 7 })
    expect(formToUserRequest({ ...values, role: 'KomendantChoragwi' })).toMatchObject({ troopId: null, hufiecId: null })
  })

  it('lets a druzynowy stay without a troop', () => {
    expect(formToUserRequest({ ...values, troopId: '' }).troopId).toBeNull()
  })

  it('asks komenda for a hufiec and a new account for email and password', () => {
    expect(userSchema(false).safeParse({ ...values, role: 'KomendaHufca', hufiecId: '' }).success).toBe(false)
    expect(userSchema(false).safeParse(values).success).toBe(true)
    expect(userSchema(true).safeParse(values).success).toBe(false)
    expect(userSchema(true).safeParse({ ...values, email: 'jan@example.com', password: 'dlugie-haslo' }).success).toBe(true)
  })
})
