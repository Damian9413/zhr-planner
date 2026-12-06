import { useFieldArray, type UseFormReturn } from 'react-hook-form'
import type { GoalResponse } from '../../../shared/api/types'
import type { ActivityFormValues } from '../schema'

const weights = [1, 2, 3, 4, 5]

type StepGoalsFieldProps = {
  form: UseFormReturn<ActivityFormValues>
  index: number
  goals: GoalResponse[]
}

// goals of one point, saved with the activity, each counts for coverage with its weight
export function StepGoalsField({ form, index, goals }: StepGoalsFieldProps) {
  const field = useFieldArray({ control: form.control, name: `steps.${index}.goals` })
  const nameById = new Map(goals.map((goal) => [String(goal.id), goal.name]))
  const used = new Set(field.fields.map((item) => item.goalId))
  const free = goals.filter((goal) => !used.has(String(goal.id)))
  const error = form.formState.errors.steps?.[index]?.goals?.message
  const point = index + 1

  if (goals.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {field.fields.map((item, goalIndex) => {
        const name = nameById.get(item.goalId) ?? 'Cel'
        return (
          <span key={item.id} className="inline-flex items-center gap-1 rounded-full border border-line bg-surface py-0.5 pl-2.5 pr-1 text-label-sm text-on-surface">
            <span className="material-symbols-outlined text-[14px] text-on-surface-muted" aria-hidden="true">flag</span>
            {name}
            <select
              aria-label={`Waga celu ${name} w punkcie ${point}`}
              className="rounded-sm bg-transparent tabular-nums text-on-surface-muted focus-visible:outline-2 focus-visible:outline-primary"
              {...form.register(`steps.${index}.goals.${goalIndex}.weight`, { valueAsNumber: true })}
            >
              {weights.map((weight) => (
                <option key={weight} value={weight}>
                  waga {weight}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-label={`Odepnij cel ${name} od punktu ${point}`}
              onClick={() => field.remove(goalIndex)}
              className="flex size-5 items-center justify-center rounded-full text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">close</span>
            </button>
          </span>
        )
      })}
      {free.length > 0 && (
        <select
          aria-label={`Dodaj cel do punktu ${point}`}
          value=""
          onChange={(event) => event.target.value && field.append({ goalId: event.target.value, weight: 3 })}
          className="rounded-full border border-dashed border-line bg-transparent px-2.5 py-0.5 text-label-sm text-on-surface-muted hover:text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
        >
          <option value="">+ cel punktu</option>
          {free.map((goal) => (
            <option key={goal.id} value={goal.id}>
              {goal.name}
            </option>
          ))}
        </select>
      )}
      {error && <span className="text-label-sm text-status-changes">{error}</span>}
    </div>
  )
}
