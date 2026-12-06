import { describe, expect, it } from 'vitest'
import type { ActivityResponse, ScheduleBlock } from '../../shared/api/types'
import { activitiesInCell, covers, parseBlock, tripDays } from './schedule'

function activity(id: number, startDate: string, startBlock: ScheduleBlock, endDate: string, endBlock: ScheduleBlock): ActivityResponse {
  return {
    id,
    name: `a${id}`,
    description: null,
    startDate,
    startBlock,
    endDate,
    endBlock,
    order: 0,
    startTime: null,
    endTime: null,
    location: null,
    neededItems: null,
    helperCount: 0,
    responsiblePerson: 'Druzynowy',
    responsibleStaffId: null,
    safetyNotes: null,
    steps: [],
    workPlanId: 1,
  }
}

describe('tripDays', () => {
  it('includes the first and the last day across months', () => {
    expect(tripDays('2027-01-30', '2027-02-02')).toEqual(['2027-01-30', '2027-01-31', '2027-02-01', '2027-02-02'])
  })
})

describe('covers', () => {
  const hike = activity(1, '2027-01-24', 'Second', '2027-01-26', 'First')

  it('covers the rest of the first day, the middle day and the start of the last', () => {
    expect(covers(hike, '2027-01-24', 'First')).toBe(false)
    expect(covers(hike, '2027-01-24', 'Evening')).toBe(true)
    expect(covers(hike, '2027-01-25', 'Second')).toBe(true)
    expect(covers(hike, '2027-01-26', 'First')).toBe(true)
    expect(covers(hike, '2027-01-26', 'Second')).toBe(false)
  })
})

describe('activitiesInCell', () => {
  it('puts the activity that goes on before the one that starts here', () => {
    const hike = activity(1, '2027-01-24', 'Second', '2027-01-25', 'First')
    const rollCall = activity(2, '2027-01-25', 'First', '2027-01-25', 'First')

    const cell = activitiesInCell([hike, rollCall], '2027-01-25', 'First')

    expect(cell.continuing.map((a) => a.id)).toEqual([1])
    expect(cell.starting.map((a) => a.id)).toEqual([2])
  })
})

describe('parseBlock', () => {
  it('reads a block from the url and falls back to the first one', () => {
    expect(parseBlock('Evening')).toBe('Evening')
    expect(parseBlock('Night')).toBe('First')
    expect(parseBlock(null)).toBe('First')
  })
})
