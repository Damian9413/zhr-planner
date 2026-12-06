import { useState } from 'react'
import { Link } from 'react-router'
import { formErrorText } from '../../../shared/api/formErrors'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { cx } from '../../../shared/ui/cx'
import { Select } from '../../../shared/ui/Input'
import { useActivityGoals, useGoals, useLinkGoal } from '../api'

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
  const [goalId, setGoalId] = useState('')
  const [weight, setWeight] = useState(3)
  const error = formErrorText(link.add.error) || formErrorText(link.change.error) || formErrorText(link.remove.error)

  function add() {
    const selected = Number(goalId)
    if (!selected) return
    link.add.mutate({ goalId: selected, weight }, { onSuccess: () => setGoalId('') })
  }

  return (
    <Card className="flex flex-col gap-4 p-6">
      <div>
        <h2 className="text-headline-md">Cele tych zajęć</h2>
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

      {goals.length === 0 ? (
        <p className="text-body-md text-on-surface-muted">
          Plan nie ma jeszcze celów.{' '}
          <Link to={`/plany/${planId}/cele/nowy`} className="text-primary underline-offset-4 hover:underline">
            Dodaj cel
          </Link>
        </p>
      ) : (
        free.length > 0 && (
          <div className="flex flex-wrap items-end gap-3 border-t border-line pt-4">
            <div className="min-w-56 flex-1">
              <Select id="link-goal" label="Przypnij cel" value={goalId} onChange={(event) => setGoalId(event.target.value)}>
                <option value="">Wybierz cel</option>
                {free.map((goal) => (
                  <option key={goal.id} value={goal.id}>
                    {goal.name}
                  </option>
                ))}
              </Select>
            </div>
            <WeightPicker name="new-weight" label="Waga nowego celu" value={weight} onChange={setWeight} />
            <Button onClick={add} disabled={goalId === '' || link.add.isPending}>
              Przypnij
            </Button>
          </div>
        )
      )}
    </Card>
  )
}
