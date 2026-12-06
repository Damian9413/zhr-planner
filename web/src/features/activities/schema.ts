import { z } from 'zod'
import type { ActivityRequest, ActivityResponse, ScheduleBlock } from '../../shared/api/types'
import { formatTime } from '../../shared/format/labels'
import { compareCell } from '../workplans/schedule'

const blocks: [ScheduleBlock, ...ScheduleBlock[]] = ['First', 'Second', 'Evening']
const dateFields: ('startDate' | 'endDate')[] = ['startDate', 'endDate']

// same limits as ActivityRequest, plan dates come from the plan
export function makeActivitySchema(planStart: string, planEnd: string) {
  return z
    .object({
      name: z.string().trim().min(1, 'Podaj nazwę zajęć.').max(200, 'Maksymalnie 200 znaków.'),
      description: z.string().max(1000, 'Maksymalnie 1000 znaków.'),
      startDate: z.string().min(1, 'Podaj dzień startu.'),
      startBlock: z.enum(blocks),
      endDate: z.string().min(1, 'Podaj dzień końca.'),
      endBlock: z.enum(blocks),
      startTime: z.string(),
      endTime: z.string(),
      location: z.string().max(200, 'Maksymalnie 200 znaków.'),
      neededItems: z.string().max(1000, 'Maksymalnie 1000 znaków.'),
      helperCount: z
        .string()
        .regex(/^\d+$/, 'Podaj liczbę od 0 do 100.')
        .refine((value) => Number(value) <= 100, 'Podaj liczbę od 0 do 100.'),
      responsiblePerson: z.string().trim().min(1, 'Podaj osobę odpowiedzialną.').max(100, 'Maksymalnie 100 znaków.'),
      safetyNotes: z.string().max(1000, 'Maksymalnie 1000 znaków.'),
    })
    .superRefine((values, ctx) => {
      // start and end must be inside the plan, like the api check
      for (const field of dateFields) {
        const date = values[field]
        if (date && (date < planStart || date > planEnd)) {
          ctx.addIssue({ code: 'custom', path: [field], message: 'Dzień musi być w terminie planu.' })
        }
      }
      if (!values.startDate || !values.endDate) return

      // same rule as ScheduleRules.ActivityRange in the api
      const order = compareCell(values.endDate, values.endBlock, values.startDate, values.startBlock)
      if (order < 0) {
        ctx.addIssue({ code: 'custom', path: ['endBlock'], message: 'Koniec nie może być przed startem.' })
      } else if (order === 0 && values.startTime && values.endTime && values.startTime >= values.endTime) {
        ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'Godzina końca musi być po godzinie startu.' })
      }
    })
}

export type ActivityFormValues = z.input<ReturnType<typeof makeActivitySchema>>

export function emptyActivity(date: string, block: ScheduleBlock): ActivityFormValues {
  return {
    name: '',
    description: '',
    startDate: date,
    startBlock: block,
    endDate: date,
    endBlock: block,
    startTime: '',
    endTime: '',
    location: '',
    neededItems: '',
    helperCount: '0',
    responsiblePerson: '',
    safetyNotes: '',
  }
}

export function activityToForm(activity: ActivityResponse): ActivityFormValues {
  return {
    name: activity.name,
    description: activity.description ?? '',
    startDate: activity.startDate,
    startBlock: activity.startBlock,
    endDate: activity.endDate,
    endBlock: activity.endBlock,
    startTime: formatTime(activity.startTime) ?? '',
    endTime: formatTime(activity.endTime) ?? '',
    location: activity.location ?? '',
    neededItems: activity.neededItems ?? '',
    helperCount: String(activity.helperCount),
    responsiblePerson: activity.responsiblePerson,
    safetyNotes: activity.safetyNotes ?? '',
  }
}

function orNull(value: string) {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

export function formToActivityRequest(values: ActivityFormValues): ActivityRequest {
  return {
    name: values.name.trim(),
    description: orNull(values.description),
    startDate: values.startDate,
    startBlock: values.startBlock,
    endDate: values.endDate,
    endBlock: values.endBlock,
    startTime: orNull(values.startTime),
    endTime: orNull(values.endTime),
    location: orNull(values.location),
    neededItems: orNull(values.neededItems),
    helperCount: Number(values.helperCount),
    responsiblePerson: values.responsiblePerson.trim(),
    safetyNotes: orNull(values.safetyNotes),
  }
}
