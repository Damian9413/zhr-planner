import { describe, expect, it } from 'vitest'
import type { WorkPlanResponse } from '../../shared/api/types'
import { characteristicsSchema, emptyPlan, planSchema, planWithCharacteristics } from './schema'

const valid = { ...emptyPlan, name: 'Obóz', startDate: '2027-07-04', endDate: '2027-07-21' }

function errorPaths(values: unknown) {
  const result = planSchema.safeParse(values)
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'))
}

describe('planSchema', () => {
  it('accepts a normal plan', () => {
    expect(errorPaths(valid)).toEqual([])
  })

  it('rejects a one day trip and an end before the start', () => {
    expect(errorPaths({ ...valid, endDate: '2027-07-04' })).toEqual(['endDate'])
    expect(errorPaths({ ...valid, endDate: '2027-07-01' })).toEqual(['endDate'])
  })

  it('uses the dto limits', () => {
    expect(errorPaths({ ...valid, name: ' ' })).toEqual(['name'])
    expect(errorPaths({ ...valid, name: 'x'.repeat(101) })).toEqual(['name'])
    expect(errorPaths({ ...valid, location: 'x'.repeat(201) })).toEqual(['location'])
  })
})

describe('characteristicsSchema', () => {
  it('uses the same 2000 limit as the plan', () => {
    expect(characteristicsSchema.safeParse({ characteristics: 'x'.repeat(2000) }).success).toBe(true)
    expect(characteristicsSchema.safeParse({ characteristics: 'x'.repeat(2001) }).success).toBe(false)
  })
})

describe('planWithCharacteristics', () => {
  it('keeps the plan and changes only the characteristics', () => {
    const plan: WorkPlanResponse = {
      id: 3,
      status: 'Draft',
      name: 'Obóz',
      tripType: 'ScoutCamp',
      startDate: '2027-07-04',
      endDate: '2027-07-21',
      location: 'Cisowiec',
      dailySchedule: null,
      characteristics: 'stara',
      troopId: 1,
    }

    expect(planWithCharacteristics(plan, '  Drużyna potrzebuje terenówki.  ')).toEqual({
      name: 'Obóz',
      tripType: 'ScoutCamp',
      startDate: '2027-07-04',
      endDate: '2027-07-21',
      location: 'Cisowiec',
      dailySchedule: null,
      characteristics: 'Drużyna potrzebuje terenówki.',
    })
    expect(planWithCharacteristics(plan, ' ').characteristics).toBeNull()
  })
})
