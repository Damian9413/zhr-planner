import { describe, expect, it } from 'vitest'
import type { ActivityResponse, ScheduleBlock, StaffMemberResponse, StaffTaskResponse } from '../../shared/api/types'
import { scheduleFill, tasksByStaff } from './planOverview'

function activity(id: number, startDate: string, startBlock: ScheduleBlock, endDate: string, endBlock: ScheduleBlock): ActivityResponse {
  return {
    id,
    name: `Zajęcia ${id}`,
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

function member(id: number, name: string): StaffMemberResponse {
  return { id, name, role: 'Obozny', color: 'Teal', workPlanId: 1 }
}

function task(id: number, staffMemberId: number, isDone: boolean): StaffTaskResponse {
  return { id, text: 'x', staffMemberId, activityId: null, isDone, createdAt: '2027-07-01T10:00:00Z', workPlanId: 1 }
}

describe('scheduleFill', () => {
  it('counts every block an activity starts in or goes through', () => {
    const fill = scheduleFill('2027-07-04', '2027-07-05', [activity(1, '2027-07-04', 'Second', '2027-07-05', 'First')])

    expect(fill.total).toBe(6)
    expect(fill.filled).toBe(3)
    expect(fill.days[0].blocks.map((item) => item.filled)).toEqual([false, true, true])
    expect(fill.days[1].blocks.map((item) => item.filled)).toEqual([true, false, false])
  })

  it('has nothing filled without activities', () => {
    expect(scheduleFill('2027-07-04', '2027-07-04', []).filled).toBe(0)
  })
})

describe('tasksByStaff', () => {
  it('counts open and done tasks and puts the busiest person first', () => {
    const load = tasksByStaff([member(1, 'Anna'), member(2, 'Ola'), member(3, 'Ewa')], [task(1, 2, false), task(2, 2, false), task(3, 1, true)])

    expect(load.map((item) => [item.member.name, item.open, item.done])).toEqual([
      ['Ola', 2, 0],
      ['Anna', 0, 1],
      ['Ewa', 0, 0],
    ])
  })
})
