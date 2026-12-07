import { describe, expect, it } from 'vitest'
import type { ActivitySnapshot, WorkPlanSnapshotContent } from '../../shared/api/types'
import { diffSnapshots, isEmptyDiff } from './diffSnapshots'

function activity(id: number, overrides: Partial<ActivitySnapshot> = {}): ActivitySnapshot {
  return {
    id,
    name: `Zajęcia ${id}`,
    description: null,
    startDate: '2027-07-05',
    startBlock: 'First',
    endDate: '2027-07-05',
    endBlock: 'First',
    order: 0,
    startTime: null,
    endTime: null,
    location: null,
    neededItems: null,
    helperCount: 1,
    responsiblePerson: null,
    responsibleStaffName: 'Ola',
    safetyNotes: null,
    goals: [],
    steps: [],
    ...overrides,
  }
}

const base: WorkPlanSnapshotContent = {
  schemaVersion: 1,
  name: 'Obóz',
  tripType: 'ScoutCamp',
  startDate: '2027-07-04',
  endDate: '2027-07-21',
  location: 'Cisowiec',
  dailySchedule: null,
  characteristics: null,
  goals: [{ id: 1, category: 'Scouting', name: 'Mapa', description: null }],
  activities: [activity(1), activity(2)],
  patrols: [{ name: 'Wilki', memberCount: 7, notes: null }],
  staff: [{ name: 'Ola', role: 'Obozny' }],
  links: [],
}

describe('diffSnapshots', () => {
  it('finds nothing when both versions are the same', () => {
    expect(isEmptyDiff(diffSnapshots(base, structuredClone(base)))).toBe(true)
  })

  it('treats a renamed activity as one change with the old name', () => {
    const after = { ...base, activities: [activity(1, { name: 'Gra nocna', startBlock: 'Evening', endBlock: 'Evening' }), activity(2)] }

    expect(diffSnapshots(base, after).activities).toEqual([
      { kind: 'changed', name: 'Gra nocna', previousName: 'Zajęcia 1', fields: ['name', 'when'] },
    ])
  })

  it('lists added and removed activities', () => {
    const after = { ...base, activities: [activity(2), activity(3)] }

    expect(diffSnapshots(base, after).activities).toEqual([
      { kind: 'added', name: 'Zajęcia 3', previousName: null, fields: [] },
      { kind: 'removed', name: 'Zajęcia 1', previousName: null, fields: [] },
    ])
  })

  it('sees new goal weights and points inside an activity', () => {
    const after = {
      ...base,
      activities: [activity(1, { goals: [{ goalId: 1, weight: 3 }], steps: [{ order: 0, text: 'Start', responsibleStaffName: null, goals: [] }] }), activity(2)],
    }

    expect(diffSnapshots(base, after).activities[0].fields).toEqual(['goals', 'steps'])
  })

  it('compares plan fields and parts matched by name', () => {
    const after = {
      ...base,
      endDate: '2027-07-22',
      patrols: [{ name: 'Wilki', memberCount: 8, notes: null }],
      staff: [],
      links: [{ title: 'Mapa', url: 'https://example.com' }],
    }
    const diff = diffSnapshots(base, after)

    expect(diff.plan).toEqual(['dates'])
    expect(diff.patrols).toEqual([{ kind: 'changed', name: 'Wilki', previousName: null, fields: ['memberCount'] }])
    expect(diff.staff[0].kind).toBe('removed')
    expect(diff.links[0].kind).toBe('added')
  })
})
