import { useState } from 'react'
import { noteHint } from '../../../shared/access/planAccess'
import type { ReviewNoteResponse } from '../../../shared/api/types'
import { useAuth } from '../../../shared/auth/AuthContext'
import { Card } from '../../../shared/ui/Card'
import { usePanelParam } from '../../../shared/ui/usePanelParam'
import { ActivityDrawer } from '../../activities/components/ActivityDrawer'
import { useReviews } from '../../reviews/api'
import { ReviewMargin } from '../../reviews/components/ReviewMargin'
import { isOpenTask, type NoteTarget } from '../../reviews/notes'
import { useStaff } from '../../staff/api'
import { StaffLegend } from '../../staff/components/StaffLegend'
import { staffById } from '../../staff/staffLookup'
import { useActivities } from '../api'
import { ScheduleGrid } from '../components/ScheduleGrid'
import { usePlanContext } from '../planContext'
import { cellKey, parseBlock } from '../schedule'

export function ScheduleTab() {
  const { plan, capabilities } = usePlanContext()
  const { session } = useAuth()
  const activitiesQuery = useActivities(plan.id)
  const reviewsQuery = useReviews(plan.id)
  const staff = useStaff(plan.id).data ?? []
  const panel = usePanelParam('zajecia', ['data', 'blok', 'zadanie'])
  const [target, setTarget] = useState<NoteTarget>({ kind: 'plan' })
  const [focused, setFocused] = useState<{ cell: string | null; activityId: number | null }>({ cell: null, activityId: null })
  const rounds = reviewsQuery.data ?? []
  const activities = activitiesQuery.data ?? []
  const openActivity = activities.find((activity) => String(activity.id) === panel.value)
  const newAt =
    panel.value === 'nowe' && capabilities.canEdit
      ? { date: panel.params.get('data') ?? plan.startDate, block: parseBlock(panel.params.get('blok')) }
      : undefined

  // open notes per cell, taken from the api data
  const openNotesByCell = new Map<string, ReviewNoteResponse[]>()
  for (const note of rounds.flatMap((round) => round.notes)) {
    if (!isOpenTask(note) || note.date === null || note.block === null) continue
    const key = cellKey(note.date, note.block)
    openNotesByCell.set(key, [...(openNotesByCell.get(key) ?? []), note])
  }

  // an activity note lights up its card, a cell note or a note of a deleted activity lights up the cell
  function focusNote(note: ReviewNoteResponse) {
    const activity = note.activityId === null ? undefined : activities.find((item) => item.id === note.activityId)
    if (activity) {
      setFocused({ cell: null, activityId: activity.id })
      document.getElementById(`activity-${activity.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    if (note.date === null || note.block === null) return
    setFocused({ cell: cellKey(note.date, note.block), activityId: null })
    document.getElementById(`cell-${note.date}-${note.block}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  function openActivityPanel(activityId: number) {
    panel.open(String(activityId))
  }

  function noteToOpenActivity() {
    if (openActivity) setTarget({ kind: 'activity', activityId: openActivity.id, name: openActivity.name })
    panel.close()
  }

  return (
    <>
      {plan.dailySchedule && (
        <Card className="p-4">
          <h2 className="text-label-lg">Plan dnia</h2>
          <p className="mt-1.5 whitespace-pre-line text-body-md text-on-surface-muted">{plan.dailySchedule}</p>
        </Card>
      )}

      <StaffLegend staff={staff} />

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <ScheduleGrid
          planId={plan.id}
          startDate={plan.startDate}
          endDate={plan.endDate}
          activities={activities}
          openNotesByCell={openNotesByCell}
          canAddNote={capabilities.canAddNote}
          canAddressNote={capabilities.canAddressNote}
          canEdit={capabilities.canEdit}
          target={target}
          focusedCell={focused.cell}
          focusedActivityId={focused.activityId}
          staffById={staffById(staff)}
          onSelect={setTarget}
          onOpen={openActivityPanel}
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

      {(openActivity || newAt) && (
        <ActivityDrawer
          key={panel.value}
          plan={plan}
          activity={openActivity}
          newAt={newAt}
          staff={staff}
          capabilities={capabilities}
          onClose={panel.close}
          onCreated={openActivityPanel}
          onNote={noteToOpenActivity}
        />
      )}
    </>
  )
}
