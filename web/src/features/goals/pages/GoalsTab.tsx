import { useState } from 'react'
import { Link } from 'react-router'
import { formErrorText } from '../../../shared/api/formErrors'
import type { GoalResponse } from '../../../shared/api/types'
import { goalCategories, goalCategoryHeading } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { buttonClass } from '../../../shared/ui/buttonClass'
import { Card } from '../../../shared/ui/Card'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { panelItem, usePanelParam } from '../../../shared/ui/usePanelParam'
import { COVERAGE_THRESHOLD } from '../../coverage/coverage'
import { CoverageRow } from '../../coverage/CoverageRow'
import { usePlanContext } from '../../workplans/planContext'
import { GoalDetailsPanel } from '../components/GoalDetailsPanel'
import { GoalPanel } from '../components/GoalPanel'
import { useCoverage, useDeleteGoal, useGoals } from '../api'

// goals and their coverage on one tab, the api still counts the coverage
export function GoalsTab() {
  const { plan, capabilities } = usePlanContext()
  const goals = useGoals(plan.id)
  const coverage = useCoverage(plan.id)
  const remove = useDeleteGoal(plan.id)
  const [toDelete, setToDelete] = useState<GoalResponse | null>(null)
  const rows = coverage.data ?? []
  const goalById = new Map((goals.data ?? []).map((goal) => [goal.id, goal]))
  const covered = rows.filter((row) => row.isCovered).length
  const panel = usePanelParam('cel')
  const editing = panelItem(panel.value, goals.data ?? [])

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-body-md text-on-surface-muted">
          Cel jest pokryty od sumy wag {COVERAGE_THRESHOLD}. Wagi 1 do 5 ustawiasz przy zajęciach.
        </p>
        <div className="flex items-center gap-4">
          {rows.length > 0 && (
            <p className="font-display text-headline-md tabular-nums">
              pokryte {covered} z {rows.length}
            </p>
          )}
          {capabilities.canEdit && (
            <Link to="?cel=nowy" className={buttonClass('primary')}>
              <span className="material-symbols-outlined" aria-hidden="true">add</span>
              Dodaj cel
            </Link>
          )}
        </div>
      </div>

      {(goals.isPending || coverage.isPending) && <p className="text-body-md text-on-surface-muted">Ładowanie celów…</p>}
      {coverage.isSuccess && rows.length === 0 && <Card className="p-6 text-body-md text-on-surface-muted">Ten plan nie ma jeszcze celów.</Card>}

      {goalCategories.map((category) => {
        const items = rows.filter((row) => row.category === category)
        if (items.length === 0) return null
        return (
          <Card key={category}>
            <h2 className="border-b border-line px-4 py-3 text-label-lg">{goalCategoryHeading[category]}</h2>
            <ul className="divide-y divide-line">
              {items.map((row) => {
                const goal = goalById.get(row.goalId)
                return (
                  <CoverageRow
                    key={row.goalId}
                    goal={row}
                    nameTo={`?cel=${row.goalId}`}
                    description={goal?.description}
                    actions={
                      capabilities.canEdit &&
                      goal && (
                        <>
                          <Link to={`?cel=${goal.id}`} className={buttonClass('ghost')}>
                            Edytuj
                          </Link>
                          <Button variant="ghost" onClick={() => setToDelete(goal)}>
                            Usuń
                          </Button>
                        </>
                      )
                    }
                  />
                )
              })}
            </ul>
          </Card>
        )
      })}

      {capabilities.canEdit && editing.isOpen && <GoalPanel key={panel.value} planId={plan.id} goal={editing.item} onClose={panel.close} />}
      {!capabilities.canEdit && editing.item && (
        <GoalDetailsPanel goal={editing.item} coverage={rows.find((row) => row.goalId === editing.item?.id)} onClose={panel.close} />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Usunąć cel?"
        confirmLabel="Usuń cel"
        confirmTwice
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
