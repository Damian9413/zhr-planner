export type UserRole = 'Druzynowy' | 'KomendaHufca' | 'KomendantChoragwi'

export type WorkPlanStatus = 'Draft' | 'Submitted' | 'ChangesRequest' | 'Approved'

export type TripType = 'WinterCamp' | 'ScoutCamp' | 'JuniorScoutCamp' | 'WeekendCamp' | 'Expedition'

export type ScheduleBlock = 'First' | 'Second' | 'Evening'

export type GoalCategory = 'Scouting' | 'Methodological' | 'Staff'

export type StaffRole = 'Komendant' | 'Obozny' | 'Metodyczny'

export type StaffColor = 'Red' | 'Orange' | 'Amber' | 'Green' | 'Teal' | 'Blue' | 'Violet' | 'Pink'

export type StaffMemberRequest = {
  name: string
  role: StaffRole
  color: StaffColor
}

export type StaffMemberResponse = StaffMemberRequest & {
  id: number
  workPlanId: number
}

export type StaffTaskRequest = {
  text: string
  staffMemberId: number
  activityId: number | null
}

export type StaffTaskResponse = StaffTaskRequest & {
  id: number
  isDone: boolean
  createdAt: string
  workPlanId: number
}

export type MaterialKind = 'Note' | 'Link' | 'File'

export type MaterialRequest = {
  kind: MaterialKind
  title: string
  text: string | null
  url: string | null
}

export type MaterialResponse = MaterialRequest & {
  id: number
  fileName: string | null
  contentType: string | null
  sizeBytes: number | null
  createdAt: string
  workPlanId: number
}

export type AttachmentResponse = {
  id: number
  fileName: string
  sizeBytes: number
  uploadedAt: string
  activityId: number
}

export type StepGoal = {
  goalId: number
  weight: number
}

export type ActivityStepRequest = {
  text: string
  responsibleStaffId: number | null
  goals: StepGoal[]
}

export type ActivityStepResponse = ActivityStepRequest & {
  id: number
  order: number
}

export type GoalRequest = {
  name: string
  category: GoalCategory
  description: string | null
}

export type GoalResponse = GoalRequest & {
  id: number
  workPlanId: number
}

export type GoalCoverageResponse = {
  goalId: number
  name: string
  category: GoalCategory
  weightSum: number
  percent: number
  isCovered: boolean
}

export type ActivityGoalListItem = {
  goalId: number
  name: string
  weight: number
}

export type PatrolRequest = {
  name: string
  memberCount: number
  leaderName: string | null
  notes: string | null
}

export type ActivityResponse = {
  id: number
  name: string
  description: string | null
  startDate: string
  startBlock: ScheduleBlock
  endDate: string
  endBlock: ScheduleBlock
  order: number
  startTime: string | null
  endTime: string | null
  location: string | null
  neededItems: string | null
  helperCount: number
  responsiblePerson: string | null
  responsibleStaffId: number | null
  safetyNotes: string | null
  steps: ActivityStepResponse[]
  workPlanId: number
}

export type ReviewNoteResponse = {
  id: number
  roundNumber: number | null
  snapshotVersion: number | null
  activityId: number | null
  activityName: string | null
  date: string | null
  block: ScheduleBlock | null
  isRoundComment: boolean
  text: string | null
  createdByUserId: number
  createdAt: string
  isAddressed: boolean
  addressedNote: string | null
  addressedAt: string | null
}

export type ReviewRoundResponse = {
  roundNumber: number | null
  notes: ReviewNoteResponse[]
}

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

export type TroopRequest = {
  shortName: string
  fullName: string | null
  hufiecId: number
}

export type HufiecResponse = {
  id: number
  name: string
}

export type UserResponse = {
  id: number
  email: string
  displayName: string
  nickname: string | null
  role: UserRole
  troopId: number | null
  hufiecId: number | null
  isActive: boolean
  createdAt: string
}

export type RegisterRequest = {
  email: string
  displayName: string
  password: string
}

export type UpdateProfileRequest = {
  displayName: string
  nickname: string | null
}

export type ChangePasswordRequest = {
  currentPassword: string
  newPassword: string
}

export type UpdateUserRequest = {
  displayName: string
  role: UserRole
  troopId: number | null
  hufiecId: number | null
}

export type CreateUserRequest = UpdateUserRequest & {
  email: string
  password: string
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

export type UpdateWorkPlanRequest = {
  name: string
  tripType: TripType
  startDate: string
  endDate: string
  location: string | null
  dailySchedule: string | null
  characteristics: string | null
}

export type CreateWorkPlanRequest = UpdateWorkPlanRequest & { troopId: number }

export type ActivityRequest = {
  name: string
  description: string | null
  startDate: string
  startBlock: ScheduleBlock
  endDate: string
  endBlock: ScheduleBlock
  startTime: string | null
  endTime: string | null
  location: string | null
  neededItems: string | null
  helperCount: number
  responsiblePerson: string | null
  responsibleStaffId: number | null
  safetyNotes: string | null
  steps: ActivityStepRequest[]
}

export type PatrolResponse = PatrolRequest & {
  id: number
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

export type GoalWeightSnapshot = {
  goalId: number
  weight: number
}

export type StepSnapshot = {
  order: number
  text: string
  responsibleStaffName: string | null
  goals: GoalWeightSnapshot[]
}

export type ActivitySnapshot = {
  id: number
  name: string
  description: string | null
  startDate: string
  startBlock: ScheduleBlock
  endDate: string
  endBlock: ScheduleBlock
  order: number
  startTime: string | null
  endTime: string | null
  location: string | null
  neededItems: string | null
  helperCount: number
  responsiblePerson: string | null
  responsibleStaffName: string | null
  safetyNotes: string | null
  goals: GoalWeightSnapshot[]
  steps: StepSnapshot[]
}

export type GoalSnapshot = {
  id: number
  category: GoalCategory
  name: string
  description: string | null
}

export type PatrolSnapshot = {
  name: string
  memberCount: number
  notes: string | null
}

export type StaffSnapshot = {
  name: string
  role: StaffRole
}

export type LinkSnapshot = {
  title: string
  url: string
}

export type WorkPlanSnapshotContent = {
  schemaVersion: number
  name: string
  tripType: TripType
  startDate: string
  endDate: string
  location: string | null
  dailySchedule: string | null
  characteristics: string | null
  goals: GoalSnapshot[]
  activities: ActivitySnapshot[]
  patrols: PatrolSnapshot[]
  staff: StaffSnapshot[]
  links: LinkSnapshot[]
}

export type WorkPlanVersionResponse = {
  version: number
  createdAt: string
  createdByUserId: number
  createdByName: string
}

export type WorkPlanVersionContentResponse = {
  version: number | null
  createdAt: string | null
  content: WorkPlanSnapshotContent
}
