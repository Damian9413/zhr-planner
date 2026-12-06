import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { planCapabilities } from '../../../shared/access/planAccess'
import { ApiError } from '../../../shared/api/apiClient'
import type { ReviewNoteResponse } from '../../../shared/api/types'
import { useAuth } from '../../../shared/auth/AuthContext'
import { formatDateRange, tripTypeLabel } from '../../../shared/format/labels'
import { buttonClass } from '../../../shared/ui/buttonClass'
import { Card } from '../../../shared/ui/Card'
import { StatusBadge } from '../../../shared/ui/StatusBadge'
import { useReviews } from '../../reviews/api'
import { ReviewMargin } from '../../reviews/components/ReviewMargin'
import { isOpenTask, type NoteTarget } from '../../reviews/notes'
import { useTroops } from '../../troop/api'
import { useActivities, useWorkPlan } from '../api'
import { ScheduleGrid } from '../components/ScheduleGrid'
import { StatusActions } from '../components/StatusActions'
import { cellKey } from '../schedule'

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

export function PlanEditorPage() {
  const params = useParams()
  const planId = Number(params.id)
  const { session } = useAuth()
  const planQuery = useWorkPlan(planId)
  const activitiesQuery = useActivities(planId)
  const reviewsQuery = useReviews(planId)
  const troops = useTroops().data ?? []
  const [target, setTarget] = useState<NoteTarget>({ kind: 'plan' })
  const [focusedCell, setFocusedCell] = useState<string | null>(null)

  if (!session) return null
  if (planQuery.isPending) return <p className="text-body-md text-on-surface-muted">Ładowanie planu…</p>

  // a hidden plan and a missing plan both come back as 404
  if (planQuery.isError) {
    const missing = planQuery.error instanceof ApiError && planQuery.error.status === 404
    return missing ? (
      <Message title="Nie ma takiego planu" text="Plan nie istnieje albo nie masz do niego dostępu." />
    ) : (
      <Message title="Nie udało się pobrać planu" />
    )
  }

  const plan = planQuery.data
  const capabilities = planCapabilities(session.role, plan.status)
  const rounds = reviewsQuery.data ?? []
  const troop = troops.find((item) => item.id === plan.troopId)

  // open notes per cell, counted from the api data
  const openNotesByCell = new Map<string, number>()
  for (const note of rounds.flatMap((round) => round.notes)) {
    if (!isOpenTask(note) || note.date === null || note.block === null) continue
    const key = cellKey(note.date, note.block)
    openNotesByCell.set(key, (openNotesByCell.get(key) ?? 0) + 1)
  }

  function focusNote(note: ReviewNoteResponse) {
    if (note.date === null || note.block === null) return
    setFocusedCell(cellKey(note.date, note.block))
    document.getElementById(`cell-${note.date}-${note.block}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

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
              <Link to={`/plany/${plan.id}/edycja`} className={buttonClass('secondary')}>
                Edytuj plan
              </Link>
            )}
            <StatusActions planId={plan.id} capabilities={capabilities} />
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

      {(plan.dailySchedule || plan.characteristics) && (
        <div className="grid gap-4 md:grid-cols-2">
          {plan.dailySchedule && (
            <Card className="p-4">
              <h2 className="text-label-lg">Plan dnia</h2>
              <p className="mt-1.5 whitespace-pre-line text-body-md text-on-surface-muted">{plan.dailySchedule}</p>
            </Card>
          )}
          {plan.characteristics && (
            <Card className="p-4">
              <h2 className="text-label-lg">Charakterystyka drużyny</h2>
              <p className="mt-1.5 whitespace-pre-line text-body-md text-on-surface-muted">{plan.characteristics}</p>
            </Card>
          )}
        </div>
      )}

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <ScheduleGrid
          planId={plan.id}
          startDate={plan.startDate}
          endDate={plan.endDate}
          activities={activitiesQuery.data ?? []}
          openNotesByCell={openNotesByCell}
          canAddNote={capabilities.canAddNote}
          canEdit={capabilities.canEdit}
          target={target}
          focusedCell={focusedCell}
          onSelect={setTarget}
        />
        <ReviewMargin
          planId={plan.id}
          rounds={rounds}
          capabilities={capabilities}
          target={target}
          onResetTarget={() => setTarget({ kind: 'plan' })}
          onFocusNote={focusNote}
        />
      </div>
    </>
  )
}
