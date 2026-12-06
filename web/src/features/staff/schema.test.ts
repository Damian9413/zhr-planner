import { describe, expect, it } from 'vitest'
import { formToStaffRequest, staffSchema } from './schema'

describe('staffSchema', () => {
  it('needs a name up to 100 characters', () => {
    expect(staffSchema.safeParse({ name: ' ', role: 'Obozny', color: 'Red' }).success).toBe(false)
    expect(staffSchema.safeParse({ name: 'a'.repeat(101), role: 'Obozny', color: 'Red' }).success).toBe(false)
    expect(staffSchema.safeParse({ name: 'Anna Nowak', role: 'Obozny', color: 'Red' }).success).toBe(true)
  })

  it('accepts only the three roles', () => {
    expect(staffSchema.safeParse({ name: 'Anna', role: 'Zastepowy', color: 'Red' }).success).toBe(false)
  })

  it('accepts only the palette colors', () => {
    expect(staffSchema.safeParse({ name: 'Anna', role: 'Obozny', color: 'Gold' }).success).toBe(false)
  })

  it('trims the name for the api', () => {
    expect(formToStaffRequest({ name: '  Anna  ', role: 'Metodyczny', color: 'Teal' })).toEqual({ name: 'Anna', role: 'Metodyczny', color: 'Teal' })
  })
})
