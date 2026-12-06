import { z } from 'zod'
import type { GoalCategory, GoalRequest, GoalResponse } from '../../shared/api/types'

const categories: [GoalCategory, ...GoalCategory[]] = ['Scouting', 'Methodological', 'Staff']

// same limits as GoalRequest in the api
export const goalSchema = z.object({
  name: z.string().trim().min(1, 'Podaj nazwę celu.').max(200, 'Maksymalnie 200 znaków.'),
  category: z.enum(categories, { message: 'Wybierz kategorię.' }),
  description: z.string().max(1000, 'Maksymalnie 1000 znaków.'),
})

export type GoalFormValues = z.input<typeof goalSchema>

export const emptyGoal: GoalFormValues = { name: '', category: 'Scouting', description: '' }

export function goalToForm(goal: GoalResponse): GoalFormValues {
  return { name: goal.name, category: goal.category, description: goal.description ?? '' }
}

export function formToGoalRequest(values: GoalFormValues): GoalRequest {
  const description = values.description.trim()
  return { name: values.name.trim(), category: values.category, description: description === '' ? null : description }
}
