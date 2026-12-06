import { describe, expect, it } from 'vitest'
import { formatDateRange, formatDay, formatTime, notesCountLabel } from './labels'

describe('formatDay', () => {
  it('writes the weekday and the day', () => {
    expect(formatDay('2027-01-15')).toBe('pt 15.01')
    expect(formatDay('2027-01-17')).toBe('nd 17.01')
  })
})

describe('formatTime', () => {
  it('drops seconds and keeps empty time empty', () => {
    expect(formatTime('10:00:00')).toBe('10:00')
    expect(formatTime(null)).toBeNull()
  })
})

describe('notesCountLabel', () => {
  it('uses the polish plural', () => {
    expect(notesCountLabel(1)).toBe('1 uwaga')
    expect(notesCountLabel(3)).toBe('3 uwagi')
    expect(notesCountLabel(5)).toBe('5 uwag')
    expect(notesCountLabel(12)).toBe('12 uwag')
    expect(notesCountLabel(22)).toBe('22 uwagi')
  })
})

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
