import { describe, expect, it } from 'vitest'
import { emptyActivity, makeActivitySchema } from './schema'

const schema = makeActivitySchema('2027-07-04', '2027-07-21')
const valid = { ...emptyActivity('2027-07-05', 'First'), name: 'Gra', responsiblePerson: 'Przyboczny' }

function errorPaths(values: unknown) {
  const result = schema.safeParse(values)
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'))
}

describe('activity schema', () => {
  it('accepts one cell without hours', () => {
    expect(errorPaths(valid)).toEqual([])
  })

  it('rejects an end before the start', () => {
    expect(errorPaths({ ...valid, startBlock: 'Second', endBlock: 'First' })).toEqual(['endBlock'])
    expect(errorPaths({ ...valid, endDate: '2027-07-04' })).toEqual(['endBlock'])
  })

  it('checks hours only inside one cell', () => {
    expect(errorPaths({ ...valid, startTime: '12:00', endTime: '12:00' })).toEqual(['endTime'])
    expect(errorPaths({ ...valid, endDate: '2027-07-06', startTime: '15:00', endTime: '09:00' })).toEqual([])
    expect(errorPaths({ ...valid, startTime: '15:00' })).toEqual([])
  })

  it('needs a staff member or a typed name', () => {
    expect(errorPaths({ ...valid, responsiblePerson: '' })).toEqual(['responsiblePerson'])
    expect(errorPaths({ ...valid, responsiblePerson: '', responsibleStaffId: '4' })).toEqual([])
  })

  it('checks every description point', () => {
    expect(errorPaths({ ...valid, steps: [{ text: 'Apel', responsibleStaffId: '' }] })).toEqual([])
    expect(errorPaths({ ...valid, steps: [{ text: ' ', responsibleStaffId: '' }] })).toEqual(['steps.0.text'])
  })

  it('keeps days inside the plan and the helper count in range', () => {
    expect(errorPaths({ ...valid, endDate: '2027-07-22' })).toEqual(['endDate'])
    expect(errorPaths({ ...valid, helperCount: '101' })).toEqual(['helperCount'])
    expect(errorPaths({ ...valid, helperCount: '-1' })).toEqual(['helperCount'])
  })
})
