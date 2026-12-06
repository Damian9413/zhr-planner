import { useState } from 'react'
import { Link } from 'react-router'
import { formErrorText } from '../../../shared/api/formErrors'
import type { GoalResponse } from '../../../shared/api/types'
import { goalCategories, goalCategoryHeading } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { buttonClass } from '../../../shared/ui/buttonClass'
import { Card } from '../../../shared/ui/Card'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { usePlanContext } from '../../workplans/planContext'
import { useDeleteGoal, useGoals } from '../api'

export function GoalsTab() {
  const { plan, capabilities } = usePlanContext()
  const goals = useGoals(plan.id)
  const remove = useDeleteGoal(plan.id)
  const [toDelete, setToDelete] = useState<GoalResponse | null>(null)
  const list = goals.data ?? []

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <p className="max-w-xl text-body-md text-on-surface-muted">
          Cel jest pokryty, gdy suma wag zajęć przypiętych do niego wynosi co najmniej 10.
        </p>
        {capabilities.canEdit && (
          <Link to={`/plany/${plan.id}/cele/nowy`} className={buttonClass('primary')}>
            <span className="material-symbols-outlined" aria-hidden="true">add</span>
            Dodaj cel
          </Link>
        )}
      </div>

      {goals.isPending && <p className="text-body-md text-on-surface-muted">Ładowanie celów…</p>}
      {goals.isSuccess && list.length === 0 && <Card className="p-6 text-body-md text-on-surface-muted">Ten plan nie ma jeszcze celów.</Card>}

      {goalCategories.map((category) => {
        const items = list.filter((goal) => goal.category === category)
        if (items.length === 0) return null
        return (
          <Card key={category}>
            <h2 className="border-b border-line px-4 py-3 text-label-lg">{goalCategoryHeading[category]}</h2>
            <ul>
              {items.map((goal) => (
                <li key={goal.id} className="flex items-start justify-between gap-4 border-t border-line px-4 py-3 first:border-t-0">
                  <div>
                    <p className="text-body-md text-on-surface">{goal.name}</p>
                    {goal.description && <p className="mt-0.5 text-label-sm text-on-surface-muted">{goal.description}</p>}
                  </div>
                  {capabilities.canEdit && (
                    <div className="flex shrink-0 gap-1">
                      <Link to={`/plany/${plan.id}/cele/${goal.id}`} className={buttonClass('ghost')}>
                        Edytuj
                      </Link>
                      <Button variant="ghost" onClick={() => setToDelete(goal)}>
                        Usuń
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        )
      })}

      <ConfirmDialog
        open={toDelete !== null}
        title="Usunąć cel?"
        confirmLabel="Usuń cel"
        pending={remove.isPending}
        error={formErrorText(remove.error)}
        onCancel={() => {
          setToDelete(null)
          remove.reset()
        }}
        onConfirm={() => toDelete && remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })}
      >
        <p className="text-body-md text-on-surface-muted">„{toDelete?.name}” zniknie razem z wagami przy zajęciach.</p>
      </ConfirmDialog>
    </>
  )
}
