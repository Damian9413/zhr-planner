import { Link } from 'react-router'
import type { ActivityResponse, ScheduleBlock } from '../../../shared/api/types'
import { formatDay, formatTime, notesCountLabel, scheduleBlockLabel } from '../../../shared/format/labels'
import { Card } from '../../../shared/ui/Card'
import { cx } from '../../../shared/ui/cx'
import { cellLabel, type NoteTarget } from '../../reviews/notes'
import { activitiesInCell, cellKey, scheduleBlocks, tripDays } from '../schedule'

type ScheduleGridProps = {
  planId: number
  startDate: string
  endDate: string
  activities: ActivityResponse[]
  openNotesByCell: Map<string, number>
  canAddNote: boolean
  canEdit: boolean
  target: NoteTarget
  focusedCell: string | null
  onSelect: (target: NoteTarget) => void
}

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

function activityMeta(activity: ActivityResponse) {
  const start = formatTime(activity.startTime)
  const end = formatTime(activity.endTime)
  const hours = start && end ? `${start}–${end}` : (start ?? end)
  return [hours, activity.responsiblePerson, activity.location].filter(Boolean).join(' · ')
}

type ActivityCardProps = {
  activity: ActivityResponse
  selected: boolean
  editTo?: string
  onSelect?: () => void
}

function ActivityCard({ activity, selected, editTo, onSelect }: ActivityCardProps) {
  const longer = activity.startDate !== activity.endDate || activity.startBlock !== activity.endBlock
  const content = (
    <>
      <span className="block text-label-lg text-on-surface">{activity.name}</span>
      <span className="block text-label-sm text-on-surface-muted">{activityMeta(activity)}</span>
      {longer && <span className="mt-0.5 block text-label-sm text-on-surface-muted">do {cellLabel(activity.endDate, activity.endBlock)}</span>}
    </>
  )
  const className = cx(
    'block w-full rounded-sm border bg-surface px-2.5 py-2 text-left',
    selected ? 'border-primary' : 'border-line',
  )

  if (editTo) {
    return (
      <Link to={editTo} className={cx(className, 'hover:border-on-surface-muted', focusRing)}>
        {content}
      </Link>
    )
  }
  if (!onSelect) return <div className={className}>{content}</div>
  return (
    <button type="button" onClick={onSelect} aria-pressed={selected} className={cx(className, 'hover:border-on-surface-muted', focusRing)}>
      {content}
    </button>
  )
}

export function ScheduleGrid(props: ScheduleGridProps) {
  const days = tripDays(props.startDate, props.endDate)

  return (
    <Card className="min-w-0 flex-1 overflow-x-auto">
      <section aria-label="Terminarz" className="grid min-w-[680px] grid-cols-[6.5rem_repeat(3,minmax(0,1fr))]">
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
              const openNotes = props.openNotesByCell.get(key) ?? 0
              const selected = props.target.kind === 'cell' && props.target.date === date && props.target.block === block
              const focused = props.focusedCell === key
              return (
                <div
                  key={block}
                  id={`cell-${date}-${block}`}
                  className={cx(
                    'flex min-h-24 flex-col gap-1.5 border-t border-l border-line p-2 transition-colors duration-150',
                    selected && 'bg-primary/10 outline outline-1 -outline-offset-1 outline-primary',
                    !selected && focused && 'bg-status-changes/10',
                  )}
                >
                  <div className="flex min-h-5 items-center justify-between gap-1">
                    {openNotes > 0 ? (
                      <span className="inline-flex items-center gap-1 text-label-sm text-status-changes">
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">chat_bubble</span>
                        {notesCountLabel(openNotes)}
                      </span>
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
                        to={`/plany/${props.planId}/zajecia/nowe?data=${date}&blok=${block}`}
                        aria-label={`Dodaj zajęcia: ${cellLabel(date, block)}`}
                        className={cx('flex size-6 items-center justify-center rounded-sm text-on-surface-muted hover:bg-surface hover:text-on-surface', focusRing)}
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                      </Link>
                    )}
                  </div>

                  {continuing.map((activity) => (
                    <p key={activity.id} className="rounded-sm border border-dashed border-line px-2.5 py-1.5 text-label-sm text-on-surface-muted">
                      {activity.name} · ciąg dalszy
                    </p>
                  ))}
                  {starting.map((activity) => (
                    <ActivityCard
                      key={activity.id}
                      activity={activity}
                      selected={props.target.kind === 'activity' && props.target.activityId === activity.id}
                      editTo={props.canEdit ? `/plany/${props.planId}/zajecia/${activity.id}` : undefined}
                      onSelect={
                        props.canAddNote ? () => props.onSelect({ kind: 'activity', activityId: activity.id, name: activity.name }) : undefined
                      }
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
