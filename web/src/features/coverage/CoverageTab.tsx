import { goalCategories, goalCategoryHeading } from '../../shared/format/labels'
import { Card } from '../../shared/ui/Card'
import { useCoverage } from '../goals/api'
import { usePlanContext } from '../workplans/planContext'
import { COVERAGE_THRESHOLD } from './coverage'
import { CoverageRow } from './CoverageRow'

export function CoverageTab() {
  const { plan } = usePlanContext()
  const coverage = useCoverage(plan.id)
  const goals = coverage.data ?? []
  const covered = goals.filter((goal) => goal.isCovered).length

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="max-w-xl text-body-md text-on-surface-muted">
          Cel jest pokryty od sumy wag {COVERAGE_THRESHOLD}. Wagi 1 do 5 ustawiasz przy zajęciach. Procent liczy serwer przy każdym odczycie.
        </p>
        {goals.length > 0 && (
          <p className="font-display text-headline-md tabular-nums">
            pokryte {covered} z {goals.length}
          </p>
        )}
      </div>

      {coverage.isPending && <p className="text-body-md text-on-surface-muted">Ładowanie pokrycia…</p>}
      {coverage.isSuccess && goals.length === 0 && (
        <Card className="p-6 text-body-md text-on-surface-muted">Dodaj cele, a raport pokaże, które są już pokryte.</Card>
      )}

      {goalCategories.map((category) => {
        const items = goals.filter((goal) => goal.category === category)
        if (items.length === 0) return null
        return (
          <Card key={category}>
            <h2 className="border-b border-line px-4 py-3 text-label-lg">{goalCategoryHeading[category]}</h2>
            <ul className="divide-y divide-line">
              {items.map((goal) => (
                <CoverageRow key={goal.goalId} goal={goal} />
              ))}
            </ul>
          </Card>
        )
      })}
    </>
  )
}
