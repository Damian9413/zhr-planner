import { useState } from 'react'
import { noteHint } from '../../../shared/access/planAccess'
import type { ReviewNoteResponse } from '../../../shared/api/types'
import { useAuth } from '../../../shared/auth/AuthContext'
import { Card } from '../../../shared/ui/Card'
import { useReviews } from '../../reviews/api'
import { ReviewMargin } from '../../reviews/components/ReviewMargin'
import { isOpenTask, type NoteTarget } from '../../reviews/notes'
import { useActivities } from '../api'
import { ScheduleGrid } from '../components/ScheduleGrid'
import { usePlanContext } from '../planContext'
import { cellKey } from '../schedule'

export function ScheduleTab() {
  const { plan, capabilities } = usePlanContext()
  const { session } = useAuth()
  const activitiesQuery = useActivities(plan.id)
  const reviewsQuery = useReviews(plan.id)
  const [target, setTarget] = useState<NoteTarget>({ kind: 'plan' })
  const [focusedCell, setFocusedCell] = useState<string | null>(null)
  const rounds = reviewsQuery.data ?? []

  // open notes per cell, taken from the api data
  const openNotesByCell = new Map<string, ReviewNoteResponse[]>()
  for (const note of rounds.flatMap((round) => round.notes)) {
    if (!isOpenTask(note) || note.date === null || note.block === null) continue
    const key = cellKey(note.date, note.block)
    openNotesByCell.set(key, [...(openNotesByCell.get(key) ?? []), note])
  }

  function focusNote(note: ReviewNoteResponse) {
    if (note.date === null || note.block === null) return
    setFocusedCell(cellKey(note.date, note.block))
    document.getElementById(`cell-${note.date}-${note.block}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <>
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
          canAddressNote={capabilities.canAddressNote}
          canEdit={capabilities.canEdit}
          target={target}
          focusedCell={focusedCell}
          onSelect={setTarget}
        />
        <ReviewMargin
          planId={plan.id}
          rounds={rounds}
          capabilities={capabilities}
          hint={session ? noteHint(session.role, plan.status) : null}
          target={target}
          onResetTarget={() => setTarget({ kind: 'plan' })}
          onFocusNote={focusNote}
        />
      </div>
    </>
  )
}
