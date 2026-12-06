import { useState } from 'react'
import { Link } from 'react-router'
import type { ActivityResponse, ReviewNoteResponse, ScheduleBlock } from '../../../shared/api/types'
import { formatDay, formatHours, notesCountLabel, scheduleBlockLabel } from '../../../shared/format/labels'
import { Card } from '../../../shared/ui/Card'
import { cx } from '../../../shared/ui/cx'
import { NoteAnswer } from '../../reviews/components/NoteAnswer'
import { cellLabel, noteAnchorLabel, type NoteTarget } from '../../reviews/notes'
import { staffCardClass } from '../../staff/staffColors'
import { responsibleName, responsibleStaff, type StaffById } from '../../staff/staffLookup'
import { activitiesInCell, cellKey, scheduleBlocks, tripDays } from '../schedule'

type ScheduleGridProps = {
  planId: number
  startDate: string
  endDate: string
  activities: ActivityResponse[]
  openNotesByCell: Map<string, ReviewNoteResponse[]>
  canAddNote: boolean
  canAddressNote: boolean
  canEdit: boolean
  target: NoteTarget
  focusedCell: string | null
  focusedActivityId: number | null
  staffById: StaffById
  onSelect: (target: NoteTarget) => void
  onOpen: (activityId: number) => void
}

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

function activityMeta(activity: ActivityResponse, staffById: StaffById) {
  return [formatHours(activity.startTime, activity.endTime), responsibleName(activity, staffById), activity.location].filter(Boolean).join(' · ')
}

type ActivityCardProps = {
  activity: ActivityResponse
  selected: boolean
  focused: boolean
  staffById: StaffById
  onOpen: () => void
}

function ActivityCard({ activity, selected, focused, staffById, onOpen }: ActivityCardProps) {
  const color = responsibleStaff(activity, staffById)?.color
  const longer = activity.startDate !== activity.endDate || activity.startBlock !== activity.endBlock
  const content = (
    <>
      <span className="block text-label-lg text-on-surface">{activity.name}</span>
      <span className="block text-label-sm text-on-surface-muted">{activityMeta(activity, staffById)}</span>
      {longer && <span className="mt-0.5 block text-label-sm text-on-surface-muted">do {cellLabel(activity.endDate, activity.endBlock)}</span>}
    </>
  )
  return (
    <button
      id={`activity-${activity.id}`}
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      className={cx(
        'block w-full rounded-sm border px-2.5 py-2 text-left',
        color ? staffCardClass[color] : 'border-line bg-surface hover:border-on-surface-muted',
        selected && 'outline-2 outline-offset-1 outline-primary',
        focused && 'ring-2 ring-status-changes ring-offset-2 ring-offset-surface-card',
        focusRing,
      )}
    >
      {content}
      {activity.steps.length > 0 && (
        <span className="mt-1 flex items-center gap-1 text-label-sm text-on-surface-muted">
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">format_list_numbered</span>
          {activity.steps.length} pkt
        </span>
      )}
    </button>
  )
}

// open notes of one cell, read in place and answered by the leader
function CellNotes({ planId, notes, canAddress }: { planId: number; notes: ReviewNoteResponse[]; canAddress: boolean }) {
  return (
    <ul className="flex flex-col gap-2 rounded-sm border border-status-changes/40 bg-status-changes/5 p-2">
      {notes.map((note) => (
        <li key={note.id} className="flex flex-col gap-1.5">
          {note.activityName && <span className="text-label-sm text-on-surface-muted">{noteAnchorLabel(note)}</span>}
          <p className="whitespace-pre-line text-body-md text-on-surface">{note.text}</p>
          <NoteAnswer planId={planId} note={note} canAnswer={canAddress} />
        </li>
      ))}
    </ul>
  )
}

export function ScheduleGrid(props: ScheduleGridProps) {
  const days = tripDays(props.startDate, props.endDate)
  const [openCell, setOpenCell] = useState<string | null>(null)

  return (
    <Card className="min-w-0 flex-1 overflow-x-auto">
      <section aria-label="Harmonogram" className="grid min-w-[680px] grid-cols-[6.5rem_repeat(3,minmax(0,1fr))]">
        <div className="bg-surface-subtle px-3 py-2.5 text-label-sm text-on-surface-muted">Dzień</div>
        {scheduleBlocks.map((block) => (
          <div key={block} className="border-l border-line bg-surface-subtle px-3 py-2.5 text-label-sm text-on-surface-muted">
            {scheduleBlockLabel[block]}
          </div>
        ))}

        {days.map((date) => (
          <div key={date} className="contents">
            <div className="border-t border-line px-3 py-3 text-label-lg tabular-nums text-on-surface">{formatDay(date)}</div>
            {scheduleBlocks.map((block: ScheduleBlock) => {
              const key = cellKey(date, block)
              const { continuing, starting } = activitiesInCell(props.activities, date, block)
              const cellNotes = props.openNotesByCell.get(key) ?? []
              const notesOpen = openCell === key && cellNotes.length > 0
              const selected = props.target.kind === 'cell' && props.target.date === date && props.target.block === block
              const focused = props.focusedCell === key
              return (
                <div
                  key={block}
                  id={`cell-${date}-${block}`}
                  className={cx(
                    'flex min-h-24 flex-col gap-1.5 border-t border-l border-line p-2 transition-colors duration-150',
                    selected && 'bg-primary/10 outline outline-1 -outline-offset-1 outline-primary',
                    !selected && focused && 'bg-status-changes/10 outline outline-2 -outline-offset-2 outline-status-changes',
                  )}
                >
                  <div className="flex min-h-5 items-center justify-between gap-1">
                    {cellNotes.length > 0 ? (
                      <button
                        type="button"
                        aria-expanded={notesOpen}
                        onClick={() => setOpenCell(notesOpen ? null : key)}
                        className={cx('inline-flex items-center gap-1 rounded-sm text-label-sm text-status-changes hover:underline', focusRing)}
                      >
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">chat_bubble</span>
                        {notesOpen ? 'Zwiń uwagi' : notesCountLabel(cellNotes.length)}
                      </button>
                    ) : (
                      <span />
                    )}
                    {props.canAddNote && (
                      <button
                        type="button"
                        aria-label={`Uwaga do komórki ${cellLabel(date, block)}`}
                        aria-pressed={selected}
                        onClick={() => props.onSelect({ kind: 'cell', date, block })}
                        className={cx('flex size-6 items-center justify-center rounded-sm text-on-surface-muted hover:bg-surface hover:text-on-surface', focusRing)}
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add_comment</span>
                      </button>
                    )}
                    {props.canEdit && (
                      <Link
                        to={`?zajecia=nowe&data=${date}&blok=${block}`}
                        aria-label={`Dodaj zajęcia: ${cellLabel(date, block)}`}
                        className={cx('flex size-6 items-center justify-center rounded-sm text-on-surface-muted hover:bg-surface hover:text-on-surface', focusRing)}
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                      </Link>
                    )}
                  </div>

                  {notesOpen && <CellNotes planId={props.planId} notes={cellNotes} canAddress={props.canAddressNote} />}

                  {continuing.map((activity) => {
                    const color = responsibleStaff(activity, props.staffById)?.color
                    return (
                      <p
                        key={activity.id}
                        className={cx(
                          'rounded-sm border border-dashed px-2.5 py-1.5 text-label-sm text-on-surface-muted',
                          color ? staffCardClass[color] : 'border-line',
                        )}
                      >
                        {activity.name} · ciąg dalszy
                      </p>
                    )
                  })}
                  {starting.map((activity) => (
                    <ActivityCard
                      key={activity.id}
                      activity={activity}
                      selected={props.target.kind === 'activity' && props.target.activityId === activity.id}
                      focused={props.focusedActivityId === activity.id}
                      staffById={props.staffById}
                      onOpen={() => props.onOpen(activity.id)}
                    />
                  ))}
                </div>
              )
            })}
          </div>
        ))}
      </section>
    </Card>
  )
}
