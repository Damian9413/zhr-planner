import { z } from 'zod'
import type { ActivityRequest, ActivityResponse, ScheduleBlock } from '../../shared/api/types'
import { formatTime } from '../../shared/format/labels'
import { compareCell } from '../workplans/schedule'

const blocks: [ScheduleBlock, ...ScheduleBlock[]] = ['First', 'Second', 'Evening']
const dateFields: ('startDate' | 'endDate')[] = ['startDate', 'endDate']

const stepGoalSchema = z.object({
  goalId: z.string().min(1, 'Wybierz cel.'),
  weight: z.number().int().min(1).max(5),
})

// same rules as ActivityStepRequest and ActivityRules.HasUniqueGoals in the api
const stepSchema = z
  .object({
    text: z.string().trim().min(1, 'Wpisz treść punktu.').max(500, 'Maksymalnie 500 znaków.'),
    responsibleStaffId: z.string(),
    goals: z.array(stepGoalSchema).max(20, 'Maksymalnie 20 celi przy punkcie.'),
  })
  .refine((step) => new Set(step.goals.map((goal) => goal.goalId)).size === step.goals.length, {
    path: ['goals'],
    message: 'Ten cel jest już przy tym punkcie.',
  })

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
      responsibleStaffId: z.string(),
      responsiblePerson: z.string().max(100, 'Maksymalnie 100 znaków.'),
      safetyNotes: z.string().max(1000, 'Maksymalnie 1000 znaków.'),
      steps: z.array(stepSchema).max(50, 'Maksymalnie 50 punktów.'),
    })
    .superRefine((values, ctx) => {
      // same rule as ActivityRules.HasResponsible in the api
      if (values.responsibleStaffId === '' && values.responsiblePerson.trim() === '') {
        ctx.addIssue({ code: 'custom', path: ['responsiblePerson'], message: 'Wybierz osobę z kadry albo wpisz imię.' })
      }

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

// fields that can get a 400 message from the api
export const activityFields: (keyof ActivityFormValues)[] = [
  'name',
  'description',
  'startDate',
  'startBlock',
  'endDate',
  'endBlock',
  'startTime',
  'endTime',
  'location',
  'neededItems',
  'helperCount',
  'responsibleStaffId',
  'responsiblePerson',
  'safetyNotes',
]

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
    responsibleStaffId: '',
    responsiblePerson: '',
    safetyNotes: '',
    steps: [],
  }
}

function idText(id: number | null) {
  return id === null ? '' : String(id)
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
    responsibleStaffId: idText(activity.responsibleStaffId),
    responsiblePerson: activity.responsiblePerson ?? '',
    safetyNotes: activity.safetyNotes ?? '',
    steps: activity.steps.map((step) => ({
      text: step.text,
      responsibleStaffId: idText(step.responsibleStaffId),
      goals: step.goals.map((goal) => ({ goalId: String(goal.goalId), weight: goal.weight })),
    })),
  }
}

function orNull(value: string) {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

function idOrNull(value: string) {
  return value === '' ? null : Number(value)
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
    responsibleStaffId: idOrNull(values.responsibleStaffId),
    responsiblePerson: orNull(values.responsiblePerson),
    safetyNotes: orNull(values.safetyNotes),
    steps: values.steps.map((step) => ({
      text: step.text.trim(),
      responsibleStaffId: idOrNull(step.responsibleStaffId),
      goals: step.goals.map((goal) => ({ goalId: Number(goal.goalId), weight: goal.weight })),
    })),
  }
}
