import { useState } from 'react'
import { formErrorText, serverFieldErrors } from '../../../shared/api/formErrors'
import type { GoalCategory } from '../../../shared/api/types'
import { goalCategories, goalCategoryLabel } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { cx } from '../../../shared/ui/cx'
import { Input, Select } from '../../../shared/ui/Input'
import { useActivityGoals, useGoals, useLinkGoal, useSaveGoal } from '../api'
import { formToGoalRequest, goalSchema } from '../schema'

const NEW_GOAL = 'nowy'

const weights = [1, 2, 3, 4, 5]

// five labelled radios, a slider would hide the exact weight
function WeightPicker({ name, label, value, disabled, onChange }: { name: string; label: string; value: number; disabled?: boolean; onChange: (weight: number) => void }) {
  return (
    <fieldset className="flex items-center gap-1" disabled={disabled}>
      <legend className="sr-only">{label}</legend>
      {weights.map((weight) => (
        <label
          key={weight}
          className={cx(
            'flex size-8 cursor-pointer items-center justify-center rounded-sm border text-label-lg tabular-nums has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary',
            value === weight ? 'border-primary bg-primary text-on-primary' : 'border-line text-on-surface-muted hover:text-on-surface',
          )}
        >
          <input type="radio" name={name} value={weight} checked={value === weight} onChange={() => onChange(weight)} className="sr-only" />
          {weight}
        </label>
      ))}
    </fieldset>
  )
}

export function ActivityGoals({ planId, activityId }: { planId: number; activityId: number }) {
  const linked = useActivityGoals(planId, activityId).data ?? []
  const goals = useGoals(planId).data ?? []
  const link = useLinkGoal(planId, activityId)
  const free = goals.filter((goal) => !linked.some((item) => item.goalId === goal.id))
  const createGoal = useSaveGoal(planId)
  const [goalId, setGoalId] = useState('')
  const [weight, setWeight] = useState(3)
  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] = useState<GoalCategory>('Scouting')
  const [problem, setProblem] = useState<string | null>(null)
  const creating = goals.length === 0 || goalId === NEW_GOAL
  const error =
    problem ??
    (serverFieldErrors(createGoal.error)[0]?.[1] ||
      formErrorText(createGoal.error) ||
      formErrorText(link.add.error) ||
      formErrorText(link.change.error) ||
      formErrorText(link.remove.error))

  // a new goal is saved first and pinned right after, the panel never closes
  async function add() {
    if (!creating) {
      link.add.mutate({ goalId: Number(goalId), weight }, { onSuccess: () => setGoalId('') })
      return
    }
    const parsed = goalSchema.safeParse({ name: newName, category: newCategory, description: '' })
    setProblem(parsed.success ? null : parsed.error.issues[0].message)
    if (!parsed.success) return
    try {
      const goal = await createGoal.mutateAsync(formToGoalRequest(parsed.data))
      await link.add.mutateAsync({ goalId: goal.id, weight })
      setNewName('')
      setGoalId('')
    } catch {
      // the error shows from the mutation state
    }
  }

  return (
    <section className="flex flex-col gap-4 border-t border-line pt-5">
      <div>
        <h3 className="text-headline-md">Cele tych zajęć</h3>
        <p className="mt-1 text-body-md text-on-surface-muted">Waga 1 do 5 mówi, ile te zajęcia dają celowi. Cel jest pokryty od sumy 10.</p>
      </div>
      {error && <p className="text-body-md text-status-changes">{error}</p>}

      {linked.length === 0 ? (
        <p className="text-body-md text-on-surface-muted">Te zajęcia nie mają jeszcze przypiętych celów.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {linked.map((item) => (
            <li key={item.goalId} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
              <span className="text-body-md text-on-surface">{item.name}</span>
              <div className="flex items-center gap-2">
                <WeightPicker
                  name={`weight-${item.goalId}`}
                  label={`Waga celu ${item.name}`}
                  value={item.weight}
                  disabled={link.change.isPending}
                  onChange={(next) => link.change.mutate({ goalId: item.goalId, weight: next })}
                />
                <Button variant="ghost" onClick={() => link.remove.mutate(item.goalId)}>
                  Odepnij
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-3 border-t border-line pt-4">
        {goals.length > 0 && (
          <Select id="link-goal" label="Przypnij cel" value={goalId} onChange={(event) => setGoalId(event.target.value)}>
            <option value="">Wybierz cel</option>
            {free.map((goal) => (
              <option key={goal.id} value={goal.id}>
                {goal.name}
              </option>
            ))}
            <option value={NEW_GOAL}>+ Nowy cel</option>
          </Select>
        )}
        {creating && (
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
            <Input id="new-goal-name" label="Nazwa nowego celu" maxLength={200} value={newName} onChange={(event) => setNewName(event.target.value)} />
            <Select id="new-goal-category" label="Kategoria" value={newCategory} onChange={(event) => setNewCategory(goalCategories.find((category) => category === event.target.value) ?? 'Scouting')}>
              {goalCategories.map((category) => (
                <option key={category} value={category}>
                  {goalCategoryLabel[category]}
                </option>
              ))}
            </Select>
          </div>
        )}
        <div className="flex flex-wrap items-end gap-3">
          <WeightPicker name="new-weight" label="Waga celu dla tych zajęć" value={weight} onChange={setWeight} />
          <Button onClick={add} disabled={(!creating && goalId === '') || link.add.isPending || createGoal.isPending}>
            {creating ? 'Dodaj i przypnij' : 'Przypnij'}
          </Button>
        </div>
      </div>
    </section>
  )
}
