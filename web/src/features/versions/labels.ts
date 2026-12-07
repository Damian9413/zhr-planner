import type { ActivityField, ChangeKind, GoalField, LinkField, PatrolField, PlanField, StaffField } from './diffSnapshots'

export const changeKindLabel: Record<ChangeKind, string> = {
  added: 'Dodano',
  removed: 'Usunięto',
  changed: 'Zmieniono',
}

export const planFieldLabel: Record<PlanField, string> = {
  name: 'nazwa',
  tripType: 'forma',
  dates: 'termin',
  location: 'miejsce',
  dailySchedule: 'rozkład dnia',
  characteristics: 'charakterystyka',
}

export const activityFieldLabel: Record<ActivityField, string> = {
  name: 'nazwa',
  when: 'termin',
  hours: 'godziny',
  description: 'opis',
  location: 'miejsce',
  neededItems: 'potrzebne rzeczy',
  helpers: 'pomocnicy',
  responsible: 'osoba odpowiedzialna',
  safetyNotes: 'bezpieczeństwo',
  goals: 'cele',
  steps: 'przebieg',
}

export const goalFieldLabel: Record<GoalField, string> = {
  name: 'nazwa',
  category: 'kategoria',
  description: 'opis',
}

export const patrolFieldLabel: Record<PatrolField, string> = {
  memberCount: 'liczba osób',
  notes: 'notatki',
}

export const staffFieldLabel: Record<StaffField, string> = { role: 'funkcja' }

export const linkFieldLabel: Record<LinkField, string> = { title: 'tytuł' }

const dateTime = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export function formatSentAt(value: string) {
  return dateTime.format(new Date(value))
}
