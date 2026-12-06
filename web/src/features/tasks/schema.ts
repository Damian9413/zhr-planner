import { z } from 'zod'
import type { StaffTaskRequest, StaffTaskResponse } from '../../shared/api/types'

// same limits as StaffTaskRequest in the api
export const taskSchema = z.object({
  text: z.string().trim().min(1, 'Wpisz, co trzeba zrobić.').max(300, 'Maksymalnie 300 znaków.'),
  staffMemberId: z.string().min(1, 'Wybierz osobę z kadry.'),
  activityId: z.string(),
})

export type TaskFormValues = z.input<typeof taskSchema>

export function emptyTask(staffMemberId = '', activityId = ''): TaskFormValues {
  return { text: '', staffMemberId, activityId }
}

export function taskToForm(task: StaffTaskResponse): TaskFormValues {
  return { text: task.text, staffMemberId: String(task.staffMemberId), activityId: task.activityId === null ? '' : String(task.activityId) }
}

export function formToTaskRequest(values: TaskFormValues): StaffTaskRequest {
  return {
    text: values.text.trim(),
    staffMemberId: Number(values.staffMemberId),
    activityId: values.activityId === '' ? null : Number(values.activityId),
  }
}
