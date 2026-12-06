import type { ActivityResponse, ScheduleBlock, StaffMemberResponse, StaffTaskResponse } from '../../shared/api/types'
import { activitiesInCell, scheduleBlocks, tripDays } from './schedule'

export type DayFill = {
  date: string
  blocks: { block: ScheduleBlock; filled: boolean }[]
}

// a block counts as filled when any activity starts in it or goes on through it
export function scheduleFill(startDate: string, endDate: string, activities: ActivityResponse[]) {
  const days: DayFill[] = tripDays(startDate, endDate).map((date) => ({
    date,
    blocks: scheduleBlocks.map((block) => {
      const { continuing, starting } = activitiesInCell(activities, date, block)
      return { block, filled: continuing.length + starting.length > 0 }
    }),
  }))
  const total = days.length * scheduleBlocks.length
  const filled = days.reduce((sum, day) => sum + day.blocks.filter((item) => item.filled).length, 0)
  return { days, filled, total }
}

export type StaffTaskLoad = {
  member: StaffMemberResponse
  open: number
  done: number
}

// who still has the most to do comes first
export function tasksByStaff(staff: StaffMemberResponse[], tasks: StaffTaskResponse[]): StaffTaskLoad[] {
  return staff
    .map((member) => {
      const own = tasks.filter((task) => task.staffMemberId === member.id)
      return { member, open: own.filter((task) => !task.isDone).length, done: own.filter((task) => task.isDone).length }
    })
    .sort((a, b) => b.open - a.open || b.done - a.done || a.member.name.localeCompare(b.member.name, 'pl'))
}
