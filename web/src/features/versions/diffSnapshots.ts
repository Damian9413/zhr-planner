import type { ActivitySnapshot, GoalSnapshot, LinkSnapshot, PatrolSnapshot, StaffSnapshot, WorkPlanSnapshotContent } from '../../shared/api/types'

export type ChangeKind = 'added' | 'removed' | 'changed'

export type ItemChange<F extends string> = {
  kind: ChangeKind
  name: string
  previousName: string | null
  fields: F[]
}

export type PlanField = 'name' | 'tripType' | 'dates' | 'location' | 'dailySchedule' | 'characteristics'
export type ActivityField = 'name' | 'when' | 'hours' | 'description' | 'location' | 'neededItems' | 'helpers' | 'responsible' | 'safetyNotes' | 'goals' | 'steps'
export type GoalField = 'name' | 'category' | 'description'
export type PatrolField = 'memberCount' | 'notes'
export type StaffField = 'role'
export type LinkField = 'title'

export type SnapshotDiff = {
  plan: PlanField[]
  activities: ItemChange<ActivityField>[]
  goals: ItemChange<GoalField>[]
  patrols: ItemChange<PatrolField>[]
  staff: ItemChange<StaffField>[]
  links: ItemChange<LinkField>[]
}

type Checks<T, F extends string> = Record<F, (item: T) => unknown>

const planChecks: Checks<WorkPlanSnapshotContent, PlanField> = {
  name: (p) => p.name,
  tripType: (p) => p.tripType,
  dates: (p) => [p.startDate, p.endDate],
  location: (p) => p.location,
  dailySchedule: (p) => p.dailySchedule,
  characteristics: (p) => p.characteristics,
}

const activityChecks: Checks<ActivitySnapshot, ActivityField> = {
  name: (a) => a.name,
  when: (a) => [a.startDate, a.startBlock, a.endDate, a.endBlock],
  hours: (a) => [a.startTime, a.endTime],
  description: (a) => a.description,
  location: (a) => a.location,
  neededItems: (a) => a.neededItems,
  helpers: (a) => a.helperCount,
  responsible: (a) => [a.responsiblePerson, a.responsibleStaffName],
  safetyNotes: (a) => a.safetyNotes,
  goals: (a) => a.goals,
  steps: (a) => a.steps,
}

const goalChecks: Checks<GoalSnapshot, GoalField> = {
  name: (g) => g.name,
  category: (g) => g.category,
  description: (g) => g.description,
}

const patrolChecks: Checks<PatrolSnapshot, PatrolField> = {
  memberCount: (p) => p.memberCount,
  notes: (p) => p.notes,
}

const staffChecks: Checks<StaffSnapshot, StaffField> = { role: (s) => s.role }
const linkChecks: Checks<LinkSnapshot, LinkField> = { title: (l) => l.title }

// lists and missing values compare by their json, the api sends them in a fixed order
function changedFields<T, F extends string>(before: T, after: T, checks: Checks<T, F>): F[] {
  // Object.keys gives string[], but a Checks object has only F keys
  return (Object.keys(checks) as F[]).filter(
    (field) => JSON.stringify(checks[field](before) ?? null) !== JSON.stringify(checks[field](after) ?? null),
  )
}

// items match by their key: a renamed activity is one change, not a delete and an add
function diffItems<T, F extends string>(
  before: T[],
  after: T[],
  key: (item: T) => string | number,
  name: (item: T) => string,
  checks: Checks<T, F>,
): ItemChange<F>[] {
  const old = new Map(before.map((item) => [key(item), item]))
  const kept = new Set(after.map(key))
  const changes: ItemChange<F>[] = []

  for (const item of after) {
    const previous = old.get(key(item))
    if (previous === undefined) {
      changes.push({ kind: 'added', name: name(item), previousName: null, fields: [] })
      continue
    }
    const fields = changedFields(previous, item, checks)
    if (fields.length > 0) {
      const renamed = name(previous) !== name(item)
      changes.push({ kind: 'changed', name: name(item), previousName: renamed ? name(previous) : null, fields })
    }
  }
  for (const item of before) {
    if (!kept.has(key(item))) changes.push({ kind: 'removed', name: name(item), previousName: null, fields: [] })
  }
  return changes
}

// what changed from one plan version to a later one, nothing here is a business rule
export function diffSnapshots(before: WorkPlanSnapshotContent, after: WorkPlanSnapshotContent): SnapshotDiff {
  return {
    plan: changedFields(before, after, planChecks),
    activities: diffItems(before.activities, after.activities, (a) => a.id, (a) => a.name, activityChecks),
    goals: diffItems(before.goals, after.goals, (g) => g.id, (g) => g.name, goalChecks),
    patrols: diffItems(before.patrols, after.patrols, (p) => p.name, (p) => p.name, patrolChecks),
    staff: diffItems(before.staff, after.staff, (s) => s.name, (s) => s.name, staffChecks),
    links: diffItems(before.links, after.links, (l) => l.url, (l) => l.title, linkChecks),
  }
}

export function isEmptyDiff(diff: SnapshotDiff) {
  return Object.values(diff).every((changes) => changes.length === 0)
}
