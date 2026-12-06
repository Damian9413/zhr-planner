import { z } from 'zod'
import type { PatrolRequest, PatrolResponse } from '../../shared/api/types'

// same limits as CreatePatrolRequest, a patrol has no personal names
export const patrolSchema = z.object({
  name: z.string().trim().min(1, 'Podaj nazwę zastępu.').max(100, 'Maksymalnie 100 znaków.'),
  memberCount: z
    .string()
    .regex(/^\d+$/, 'Podaj liczbę od 1 do 100.')
    .refine((value) => Number(value) >= 1 && Number(value) <= 100, 'Podaj liczbę od 1 do 100.'),
  notes: z.string().max(1000, 'Maksymalnie 1000 znaków.'),
})

export type PatrolFormValues = z.input<typeof patrolSchema>

export const emptyPatrol: PatrolFormValues = { name: '', memberCount: '6', notes: '' }

export function patrolToForm(patrol: PatrolResponse): PatrolFormValues {
  return { name: patrol.name, memberCount: String(patrol.memberCount), notes: patrol.notes ?? '' }
}

export function formToPatrolRequest(values: PatrolFormValues): PatrolRequest {
  const notes = values.notes.trim()
  return { name: values.name.trim(), memberCount: Number(values.memberCount), notes: notes === '' ? null : notes }
}
