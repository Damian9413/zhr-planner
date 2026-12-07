import { Link, NavLink, Outlet, useParams } from 'react-router'
import { planCapabilities } from '../../../shared/access/planAccess'
import { ApiError } from '../../../shared/api/apiClient'
import { useAuth } from '../../../shared/auth/AuthContext'
import { formatDateRange, tripTypeLabel } from '../../../shared/format/labels'
import { Card } from '../../../shared/ui/Card'
import { cx } from '../../../shared/ui/cx'
import { Button } from '../../../shared/ui/Button'
import { StatusBadge } from '../../../shared/ui/StatusBadge'
import { usePanelParam } from '../../../shared/ui/usePanelParam'
import { useCoverage } from '../../goals/api'
import { useReviews } from '../../reviews/api'
import { openNotesSummary } from '../../reviews/notes'
import { useTroops } from '../../troop/api'
import { useWorkPlan, useWorkPlanSummary } from '../api'
import { PlanPanel } from '../components/PlanPanel'
import { StatusActions } from '../components/StatusActions'
import type { PlanContext } from '../planContext'

function Message({ title, text }: { title: string; text?: string }) {
  return (
    <Card className="p-8">
      <h1 className="font-display text-headline-lg">{title}</h1>
      {text && <p className="mt-2 text-body-md text-on-surface-muted">{text}</p>}
      <Link to="/" className="mt-4 inline-block text-label-lg text-primary underline-offset-4 hover:underline">
        Wróć do planów
      </Link>
    </Card>
  )
}

const tabs = [
  { to: '', label: 'Podsumowanie' },
  { to: 'harmonogram', label: 'Harmonogram' },
  { to: 'cele', label: 'Cele' },
  { to: 'zastepy', label: 'Zastępy' },
  { to: 'kadra', label: 'Kadra' },
  { to: 'notatki', label: 'Notatki' },
  { to: 'wersje', label: 'Wersje' },
]

export function PlanLayout() {
  const params = useParams()
  const planId = Number(params.id)
  const { session } = useAuth()
  const planQuery = useWorkPlan(planId)
  const summary = useWorkPlanSummary(planId).data
  const troops = useTroops().data ?? []
  const capabilities = session && planQuery.data ? planCapabilities(session.role, planQuery.data.status) : null
  const coverage = useCoverage(planId, capabilities?.canSubmit === true).data ?? []
  const notes = openNotesSummary(useReviews(planId).data ?? [])
  const panel = usePanelParam('plan')

  if (!session) return null
  if (planQuery.isPending) return <p className="text-body-md text-on-surface-muted">Ładowanie planu…</p>

  // a hidden plan and a missing plan both come back as 404
  if (planQuery.isError || !capabilities) {
    const missing = planQuery.error instanceof ApiError && planQuery.error.status === 404
    return missing ? (
      <Message title="Nie ma takiego planu" text="Plan nie istnieje albo nie masz do niego dostępu." />
    ) : (
      <Message title="Nie udało się pobrać planu" />
    )
  }

  const plan = planQuery.data
  const troop = troops.find((item) => item.id === plan.troopId)
  const uncovered = coverage.filter((goal) => !goal.isCovered).length
  const context: PlanContext = { plan, capabilities }
  const stats = summary
    ? [
        { label: 'Uczestnicy', value: summary.totalMembers },
        { label: 'Zastępy', value: summary.patrolCount },
        { label: 'Zajęcia', value: summary.activityCount },
        { label: 'Cele pokryte', value: `${summary.coveredGoalCount}/${summary.goalCount}` },
      ]
    : []

  return (
    <>
      <nav aria-label="Ścieżka" className="flex items-center gap-2 text-label-sm text-on-surface-muted">
        <Link to="/" className="hover:text-on-surface">
          Plany
        </Link>
        <span aria-hidden="true">›</span>
        <span className="text-on-surface">{plan.name}</span>
      </nav>

      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="font-display text-display-lg">{plan.name}</h1>
          <div className="flex flex-wrap items-center gap-2">
            {capabilities.canEdit && (
              <Button variant="secondary" onClick={() => panel.open('edycja')}>
                Edytuj plan
              </Button>
            )}
            <StatusActions planId={plan.id} capabilities={capabilities} uncoveredGoals={uncovered} openNotes={notes.open} unansweredNotes={notes.unanswered} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-body-md text-on-surface-muted">
          <StatusBadge status={plan.status} />
          <span className="tabular-nums">{formatDateRange(plan.startDate, plan.endDate)}</span>
          <span>
            {tripTypeLabel[plan.tripType]}
            {plan.location && ` · ${plan.location}`}
          </span>
          {troop && <span>{troop.shortName}</span>}
        </div>
      </header>

      {stats.length > 0 && (
        <dl className="flex flex-wrap gap-x-8 gap-y-3 border-y border-line py-3">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-baseline gap-2">
              <dt className="text-label-sm text-on-surface-muted">{stat.label}</dt>
              <dd className="font-display text-headline-md tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <nav aria-label="Sekcje planu" className="-mb-2 flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]">
        {tabs.map((tab) => (
          <NavLink
            key={tab.label}
            to={tab.to === '' ? `/plany/${plan.id}` : `/plany/${plan.id}/${tab.to}`}
            end={tab.to === ''}
            className={({ isActive }) =>
              cx(
                'shrink-0 whitespace-nowrap border-b-2 px-3 py-2 text-label-lg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary',
                isActive ? 'border-primary text-on-surface' : 'border-transparent text-on-surface-muted hover:text-on-surface',
              )
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <Outlet context={context} />

      {capabilities.canEdit && panel.value === 'edycja' && (
        <PlanPanel plan={plan} troopId={plan.troopId} canDelete={capabilities.canDelete} onClose={panel.close} />
      )}
    </>
  )
}
