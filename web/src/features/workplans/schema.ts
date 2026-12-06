import { z } from 'zod'
import type { TripType, UpdateWorkPlanRequest, WorkPlanResponse } from '../../shared/api/types'

const tripTypes: [TripType, ...TripType[]] = ['WinterCamp', 'ScoutCamp', 'JuniorScoutCamp', 'WeekendCamp', 'Expedition']

const characteristicsField = z.string().max(2000, 'Maksymalnie 2000 znaków.')

// the characteristics are edited alone in the notes tab
export const characteristicsSchema = z.object({ characteristics: characteristicsField })

// same limits as CreateWorkPlanRequest and UpdateWorkPlanRequest
export const planSchema = z
  .object({
    name: z.string().trim().min(1, 'Podaj nazwę planu.').max(100, 'Maksymalnie 100 znaków.'),
    tripType: z.enum(tripTypes, { message: 'Wybierz formę wyjazdu.' }),
    startDate: z.string().min(1, 'Podaj datę początku.'),
    endDate: z.string().min(1, 'Podaj datę końca.'),
    location: z.string().max(200, 'Maksymalnie 200 znaków.'),
    dailySchedule: z.string().max(4000, 'Maksymalnie 4000 znaków.'),
    characteristics: characteristicsField,
  })
  // a trip cannot last one day, like EndAfterStart in the api
  .refine((values) => !values.startDate || !values.endDate || values.startDate < values.endDate, {
    path: ['endDate'],
    message: 'Koniec musi być po dniu początku.',
  })

export type PlanFormValues = z.input<typeof planSchema>

export const emptyPlan: PlanFormValues = {
  name: '',
  tripType: 'ScoutCamp',
  startDate: '',
  endDate: '',
  location: '',
  dailySchedule: '',
  characteristics: '',
}

function orNull(value: string) {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

export function planToForm(plan: WorkPlanResponse): PlanFormValues {
  return {
    name: plan.name,
    tripType: plan.tripType,
    startDate: plan.startDate,
    endDate: plan.endDate,
    location: plan.location ?? '',
    dailySchedule: plan.dailySchedule ?? '',
    characteristics: plan.characteristics ?? '',
  }
}

// a small edit sends the whole plan back with only the characteristics changed
export function planWithCharacteristics(plan: WorkPlanResponse, characteristics: string): UpdateWorkPlanRequest {
  return formToPlanRequest({ ...planToForm(plan), characteristics })
}

export function formToPlanRequest(values: z.output<typeof planSchema>): UpdateWorkPlanRequest {
  return {
    name: values.name,
    tripType: values.tripType,
    startDate: values.startDate,
    endDate: values.endDate,
    location: orNull(values.location),
    dailySchedule: orNull(values.dailySchedule),
    characteristics: orNull(values.characteristics),
  }
}
