import type { GoalCategory, ScheduleBlock, StaffColor, StaffRole, TripType, UserRole, WorkPlanStatus } from '../api/types'

export const staffRoleLabel: Record<StaffRole, string> = {
  Komendant: 'Komendant',
  Obozny: 'Oboźny',
  Metodyczny: 'Metodyczny',
}

export const staffRoles: StaffRole[] = ['Komendant', 'Obozny', 'Metodyczny']

export const staffColorLabel: Record<StaffColor, string> = {
  Red: 'czerwony',
  Orange: 'pomarańczowy',
  Amber: 'żółty',
  Green: 'zielony',
  Teal: 'morski',
  Blue: 'niebieski',
  Violet: 'fioletowy',
  Pink: 'różowy',
}

export const staffColors: StaffColor[] = ['Red', 'Orange', 'Amber', 'Green', 'Teal', 'Blue', 'Violet', 'Pink']

export const goalCategoryLabel: Record<GoalCategory, string> = {
  Scouting: 'harcerski',
  Methodological: 'metodyczny',
  Staff: 'kadrowy',
}

export const goalCategoryHeading: Record<GoalCategory, string> = {
  Scouting: 'Cele harcerskie',
  Methodological: 'Cele metodyczne',
  Staff: 'Cele kadrowe',
}

export const goalCategories: GoalCategory[] = ['Scouting', 'Methodological', 'Staff']

export const scheduleBlockLabel: Record<ScheduleBlock, string> = {
  First: 'I blok',
  Second: 'II blok',
  Evening: 'Wieczór',
}

const weekdays = ['nd', 'pn', 'wt', 'śr', 'cz', 'pt', 'sb']

// short weekday and day like pt 15.01
export function formatDay(date: string) {
  const [, month, day] = date.split('-')
  const weekday = weekdays[new Date(`${date}T00:00:00Z`).getUTCDay()]
  return `${weekday} ${day}.${month}`
}

// the api can send 10:00:00 so we keep hours and minutes
export function formatTime(time: string | null) {
  return time ? time.slice(0, 5) : null
}

// 340 kB or 1,2 MB, the way a polish user reads it
export function formatFileSize(sizeBytes: number) {
  if (sizeBytes < 1024 * 1024) return `${Math.max(1, Math.round(sizeBytes / 1024))} kB`
  return `${(sizeBytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`
}

// both hours as a range, or only the one that is set
export function formatHours(start: string | null, end: string | null) {
  const from = formatTime(start)
  const to = formatTime(end)
  return from && to ? `${from}–${to}` : (from ?? to)
}

// polish plural: 1 uwaga, 2 uwagi, 5 uwag, 22 uwagi
export function plural(count: number, one: string, few: string, many: string) {
  const last = count % 10
  const lastTwo = count % 100
  if (count === 1) return `1 ${one}`
  if (last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14)) return `${count} ${few}`
  return `${count} ${many}`
}

export function notesCountLabel(count: number) {
  return plural(count, 'uwaga', 'uwagi', 'uwag')
}

export const workPlanStatusLabel: Record<WorkPlanStatus, string> = {
  Draft: 'W przygotowaniu',
  Submitted: 'W weryfikacji',
  ChangesRequest: 'Do poprawy',
  Approved: 'Zatwierdzony',
}

export const tripTypeLabel: Record<TripType, string> = {
  WinterCamp: 'Zimowisko',
  ScoutCamp: 'Obóz harcerski',
  JuniorScoutCamp: 'Kolonia zuchowa',
  WeekendCamp: 'Biwak',
  Expedition: 'Wyprawa',
}

export const userRoleLabel: Record<UserRole, string> = {
  Druzynowy: 'Drużynowy',
  KomendaHufca: 'Komenda hufca',
  KomendantChoragwi: 'Komendant chorągwi',
}

// api dates come as yyyy-mm-dd
export function formatDateRange(start: string, end: string) {
  const [startYear, startMonth, startDay] = start.split('-')
  const [endYear, endMonth, endDay] = end.split('-')

  if (startYear === endYear && startMonth === endMonth) {
    return `${startDay}–${endDay}.${endMonth}.${endYear}`
  }
  if (startYear === endYear) {
    return `${startDay}.${startMonth}–${endDay}.${endMonth}.${endYear}`
  }
  return `${startDay}.${startMonth}.${startYear}–${endDay}.${endMonth}.${endYear}`
}
