import type { ActivityResponse, ScheduleBlock } from '../../shared/api/types'

export const scheduleBlocks: ScheduleBlock[] = ['First', 'Second', 'Evening']

// a block from the url, the first block when it is missing or wrong
export function parseBlock(value: string | null): ScheduleBlock {
  return scheduleBlocks.find((block) => block === value) ?? 'First'
}

// every day of the trip, first and last included
export function tripDays(start: string, end: string) {
  const days: string[] = []
  const current = new Date(`${start}T00:00:00Z`)
  const last = new Date(`${end}T00:00:00Z`)
  while (current <= last) {
    days.push(current.toISOString().slice(0, 10))
    current.setUTCDate(current.getUTCDate() + 1)
  }
  return days
}

export function cellKey(date: string, block: ScheduleBlock) {
  return `${date}|${block}`
}

// date first then the block order of the day, like ScheduleCell in the api
export function compareCell(dateA: string, blockA: ScheduleBlock, dateB: string, blockB: ScheduleBlock) {
  if (dateA !== dateB) return dateA < dateB ? -1 : 1
  return scheduleBlocks.indexOf(blockA) - scheduleBlocks.indexOf(blockB)
}

export function startsIn(activity: ActivityResponse, date: string, block: ScheduleBlock) {
  return activity.startDate === date && activity.startBlock === block
}

export function covers(activity: ActivityResponse, date: string, block: ScheduleBlock) {
  return (
    compareCell(activity.startDate, activity.startBlock, date, block) <= 0 &&
    compareCell(activity.endDate, activity.endBlock, date, block) >= 0
  )
}

// activities that go on from earlier come first, then the ones that start here
export function activitiesInCell(activities: ActivityResponse[], date: string, block: ScheduleBlock) {
  const covering = activities.filter((activity) => covers(activity, date, block))
  return {
    continuing: covering.filter((activity) => !startsIn(activity, date, block)),
    starting: covering.filter((activity) => startsIn(activity, date, block)),
  }
}
