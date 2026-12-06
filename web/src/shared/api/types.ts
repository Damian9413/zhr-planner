export type UserRole = 'Druzynowy' | 'KomendaHufca' | 'KomendantChoragwi'

export type WorkPlanStatus = 'Draft' | 'Submitted' | 'ChangesRequest' | 'Approved'

export type TripType = 'WinterCamp' | 'ScoutCamp' | 'JuniorScoutCamp' | 'WeekendCamp' | 'Expedition'

export type LoginResponse = {
  token: string
  role: UserRole
  expiresAt: string
}

export type TroopResponse = {
  id: number
  shortName: string
  fullName: string | null
  hufiecId: number
}

export type WorkPlanResponse = {
  id: number
  status: WorkPlanStatus
  name: string
  tripType: TripType
  startDate: string
  endDate: string
  location: string | null
  dailySchedule: string | null
  characteristics: string | null
  troopId: number
}

export type PatrolResponse = {
  id: number
  name: string
  memberCount: number
  notes: string | null
  workPlanId: number
}

export type WorkPlanSummaryResponse = {
  id: number
  name: string
  status: WorkPlanStatus
  tripType: TripType
  startDate: string
  endDate: string
  totalMembers: number
  patrolCount: number
  patrols: PatrolResponse[]
  goalCount: number
  activityCount: number
  coveredGoalCount: number
  coveredGoalPercent: number
}
