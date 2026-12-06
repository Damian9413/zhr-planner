import { describe, expect, it } from 'vitest'
import { emptyPlan, planSchema } from './schema'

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
