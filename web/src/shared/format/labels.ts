import type { TripType, UserRole, WorkPlanStatus } from '../api/types'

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
