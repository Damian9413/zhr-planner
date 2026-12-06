import { describe, expect, it } from 'vitest'
import { formatDateRange } from './labels'

describe('formatDateRange', () => {
  it('writes the month once inside one month', () => {
    expect(formatDateRange('2027-01-15', '2027-01-22')).toBe('15–22.01.2027')
  })

  it('writes both months inside one year', () => {
    expect(formatDateRange('2027-06-28', '2027-07-04')).toBe('28.06–04.07.2027')
  })

  it('writes both years across new year', () => {
    expect(formatDateRange('2026-12-28', '2027-01-03')).toBe('28.12.2026–03.01.2027')
  })
})
