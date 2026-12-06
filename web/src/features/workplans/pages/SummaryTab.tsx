import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { ScheduleBlock } from '../../../shared/api/types'
import { formatDay, plural, scheduleBlockLabel, staffRoleLabel } from '../../../shared/format/labels'
import { Card } from '../../../shared/ui/Card'
import { cx } from '../../../shared/ui/cx'
import { CoverageRow } from '../../coverage/CoverageRow'
import { useCoverage } from '../../goals/api'
import { useReviews } from '../../reviews/api'
import { openNotesSummary } from '../../reviews/notes'
import { useStaff } from '../../staff/api'
import { staffDotClass } from '../../staff/staffColors'
import { useTasks } from '../../tasks/api'
import { useActivities } from '../api'
import { usePlanContext } from '../planContext'
import { scheduleFill, tasksByStaff, type DayFill } from '../planOverview'
import { scheduleBlocks } from '../schedule'

const linkClass = 'text-label-lg text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

function Panel({ title, aside, children, className }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Card className={cx('flex flex-col gap-4 p-5', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-headline-md">{title}</h2>
        {aside && <p className="text-label-sm tabular-nums text-on-surface-muted">{aside}</p>}
      </div>
      {children}
    </Card>
  )
}

function DayHeader({ date }: { date: string }) {
  const [weekday, dayMonth] = formatDay(date).split(' ')
  return (
    <th scope="col" className="px-0 pb-1 text-center align-bottom font-normal">
      <span className="block text-label-sm text-on-surface-muted">{weekday}</span>
      <span className="block text-label-sm tabular-nums text-on-surface">{dayMonth.slice(0, 2)}</span>
    </th>
  )
}

function filledCount(day: DayFill) {
  return day.blocks.filter((item) => item.filled).length
}

type BlockCellProps = {
  date: string
  block: ScheduleBlock
  filled: boolean
  newActivityUrl?: (date: string, block: ScheduleBlock) => string
  tall?: boolean
}

// one block of one day, an empty block opens a new activity for the leader
function BlockCell({ date, block, filled, newActivityUrl, tall }: BlockCellProps) {
  const label = `${formatDay(date)}, ${scheduleBlockLabel[block]}: ${filled ? 'są zajęcia' : 'pusty blok'}`
  const cell = cx('block rounded-[3px]', tall ? 'h-9' : 'h-7', filled ? 'bg-status-approved/75' : 'border border-dashed border-line')
  return (
    <td className="p-0">
      {!filled && newActivityUrl ? (
        <Link
          to={newActivityUrl(date, block)}
          title={`${label}. Dodaj zajęcia`}
          aria-label={`${label}. Dodaj zajęcia`}
          className={cx(cell, 'hover:border-on-surface-muted hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-primary')}
        />
      ) : (
        <span title={label} className={cell}>
          <span className="sr-only">{label}</span>
        </span>
      )}
    </td>
  )
}

type GapItem = { done: boolean; label: string; value: string; to: string; action: string }

// the plan at a glance: who leads, what is still missing, and how far each part is
export function SummaryTab() {
  const { plan, capabilities } = usePlanContext()
  const activitiesQuery = useActivities(plan.id)
  const coverageQuery = useCoverage(plan.id)
  const staffQuery = useStaff(plan.id)
  const tasksQuery = useTasks(plan.id)
  const reviewsQuery = useReviews(plan.id)
  const activities = activitiesQuery.data ?? []
  const coverage = coverageQuery.data ?? []
  const staff = staffQuery.data ?? []
  const tasks = tasksQuery.data ?? []
  const notes = openNotesSummary(reviewsQuery.data ?? [])
  // without all the data the gaps list would show false alarms
  const loading = [activitiesQuery, coverageQuery, staffQuery, tasksQuery, reviewsQuery].some((query) => query.isPending)

  const fill = scheduleFill(plan.startDate, plan.endDate, activities)
  const fillPercent = fill.total === 0 ? 0 : Math.round((fill.filled / fill.total) * 100)
  const emptyBlocks = fill.total - fill.filled
  const emptyDays = fill.days.filter((day) => day.blocks.every((item) => !item.filled)).length
  const coveredGoals = coverage.filter((goal) => goal.isCovered).length
  const commanders = staff.filter((member) => member.role === 'Komendant')
  const otherStaff = staff.filter((member) => member.role !== 'Komendant')
  const load = tasksByStaff(staff, tasks)
  const openTasks = load.reduce((sum, item) => sum + item.open, 0)
  const doneTasks = load.reduce((sum, item) => sum + item.done, 0)
  const largestLoad = Math.max(1, ...load.map((item) => item.open + item.done))
  const planUrl = `/plany/${plan.id}`
  const newActivityUrl = capabilities.canEdit
    ? (date: string, block: ScheduleBlock) => `${planUrl}/harmonogram?zajecia=nowe&data=${date}&blok=${block}`
    : undefined

  const gaps: GapItem[] = [
    { done: emptyBlocks === 0, label: 'Puste bloki', value: String(emptyBlocks), to: `${planUrl}/harmonogram`, action: 'Harmonogram' },
    {
      done: coverage.length > 0 && coveredGoals === coverage.length,
      label: 'Pokryte cele',
      value: coverage.length === 0 ? 'brak celów' : `${coveredGoals} z ${coverage.length}`,
      to: `${planUrl}/cele`,
      action: 'Cele',
    },
    { done: commanders.length > 0, label: 'Komendant w kadrze', value: commanders.length > 0 ? 'jest' : 'brak', to: `${planUrl}/kadra`, action: 'Kadra' },
    { done: openTasks === 0, label: 'Zadania do zrobienia', value: String(openTasks), to: `${planUrl}/kadra`, action: 'Kadra' },
    { done: notes.open === 0, label: 'Otwarte uwagi komendy', value: String(notes.open), to: `${planUrl}/harmonogram`, action: 'Harmonogram' },
  ]
  const gapsLeft = gaps.filter((gap) => !gap.done).length

  if (loading) return <p className="text-body-md text-on-surface-muted">Ładowanie podsumowania…</p>

  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel title="O wyjeździe">
          <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-3">
            <div>
              <dt className="text-label-sm text-on-surface-muted">{commanders.length > 1 ? 'Komendanci' : 'Komendant'}</dt>
              <dd className="mt-1 flex flex-col gap-1 text-body-md text-on-surface">
                {commanders.length === 0 ? (
                  <span className="text-on-surface-muted">Nie ma jeszcze w kadrze</span>
                ) : (
                  commanders.map((member) => (
                    <span key={member.id} className="flex items-center gap-2">
                      <span className={cx('size-2.5 shrink-0 rounded-full', staffDotClass[member.color])} aria-hidden="true" />
                      {member.name}
                    </span>
                  ))
                )}
              </dd>
            </div>
            <div>
              <dt className="text-label-sm text-on-surface-muted">Czas trwania</dt>
              <dd className="mt-1 text-body-md tabular-nums text-on-surface">
                {plural(fill.days.length, 'dzień', 'dni', 'dni')} · {plural(fill.total, 'blok', 'bloki', 'bloków')}
              </dd>
            </div>
            <div>
              <dt className="text-label-sm text-on-surface-muted">Reszta kadry</dt>
              <dd className="mt-1 flex flex-col gap-1 text-body-md text-on-surface">
                {otherStaff.length === 0 ? (
                  <span className="text-on-surface-muted">{staff.length === 0 ? 'Brak kadry' : 'Tylko komendant'}</span>
                ) : (
                  otherStaff.map((member) => (
                    <span key={member.id} className="flex flex-wrap items-center gap-x-2">
                      <span className={cx('size-2.5 shrink-0 rounded-full', staffDotClass[member.color])} aria-hidden="true" />
                      {member.name}
                      <span className="text-label-sm text-on-surface-muted">{staffRoleLabel[member.role].toLowerCase()}</span>
                    </span>
                  ))
                )}
              </dd>
            </div>
          </dl>
          <div className="border-t border-line pt-4">
            <h3 className="text-label-lg">Charakterystyka drużyny</h3>
            <p className="mt-1 max-w-[70ch] whitespace-pre-line text-body-md text-on-surface-muted">
              {plan.characteristics ?? 'Drużynowy nie opisał jeszcze drużyny przed tym wyjazdem.'}
            </p>
            {capabilities.canEdit && (
              <Link to={`${planUrl}/notatki?charakterystyka=edycja`} className={cx(linkClass, 'mt-2 inline-block')}>
                {plan.characteristics ? 'Zmień charakterystykę' : 'Dodaj charakterystykę'}
              </Link>
            )}
          </div>
        </Panel>

        <Panel title="Co zostało" aside={gapsLeft === 0 ? 'wszystko gotowe' : `${gapsLeft} z ${gaps.length} do zrobienia`}>
          <ul className="-mx-2 flex flex-col">
            {gaps.map((gap) => {
              const content = (
                <>
                  <span
                    className={cx('material-symbols-outlined text-[20px]', gap.done ? 'text-status-approved' : 'text-status-changes')}
                    aria-hidden="true"
                  >
                    {gap.done ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                  <span className={cx('min-w-0 flex-1 text-body-md', gap.done ? 'text-on-surface-muted' : 'text-on-surface')}>
                    <span className="sr-only">{gap.done ? 'Gotowe: ' : 'Do zrobienia: '}</span>
                    {gap.label}
                  </span>
                  <span className={cx('shrink-0 text-label-lg tabular-nums', gap.done ? 'text-on-surface-muted' : 'text-on-surface')}>{gap.value}</span>
                  <span className={cx('material-symbols-outlined text-[18px] text-on-surface-muted', gap.done && 'invisible')} aria-hidden="true">
                    chevron_right
                  </span>
                </>
              )
              const row = 'flex items-center gap-3 rounded-md px-2 py-2.5'
              return (
                <li key={gap.label} className="border-t border-line first:border-t-0">
                  {gap.done ? (
                    <div className={row}>{content}</div>
                  ) : (
                    <Link
                      to={gap.to}
                      title={`Przejdź do: ${gap.action}`}
                      className={cx(row, 'hover:bg-surface-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary')}
                    >
                      {content}
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </Panel>
      </div>

      <Panel title="Wypełnienie harmonogramu" aside={`${fill.filled} z ${fill.total} bloków · ${fillPercent}%`}>
        <table className="hidden w-full table-fixed border-separate border-spacing-[3px] md:table" style={{ maxWidth: `${fill.days.length * 3.25 + 5.5}rem` }}>
          <caption className="sr-only">Które bloki w kolejnych dniach mają zajęcia</caption>
          <colgroup>
            <col className="w-20" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="sr-only">
                Blok
              </th>
              {fill.days.map((day) => (
                <DayHeader key={day.date} date={day.date} />
              ))}
            </tr>
          </thead>
          <tbody>
            {scheduleBlocks.map((block: ScheduleBlock, blockIndex) => (
              <tr key={block}>
                <th scope="row" className="truncate pr-2 text-left text-label-sm font-normal text-on-surface-muted">
                  {scheduleBlockLabel[block]}
                </th>
                {fill.days.map((day) => (
                  <BlockCell key={day.date} date={day.date} block={block} filled={day.blocks[blockIndex].filled} newActivityUrl={newActivityUrl} />
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" className="pt-1 text-left text-label-sm font-normal text-on-surface-muted">
                Zajęte
              </th>
              {fill.days.map((day) => (
                <td key={day.date} className={cx('pt-1 text-center text-label-sm tabular-nums', filledCount(day) === 0 ? 'text-on-surface-muted' : 'text-on-surface')}>
                  {filledCount(day)}/{day.blocks.length}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>

        <table className="w-full table-fixed border-separate border-spacing-[3px] md:hidden">
          <caption className="sr-only">Które bloki w kolejnych dniach mają zajęcia</caption>
          <thead>
            <tr>
              <th scope="col" className="w-20 pb-1 text-left text-label-sm font-normal text-on-surface-muted">
                Dzień
              </th>
              {scheduleBlocks.map((block) => (
                <th key={block} scope="col" className="pb-1 text-center text-label-sm font-normal text-on-surface-muted">
                  {scheduleBlockLabel[block]}
                </th>
              ))}
              <th scope="col" className="w-12 pb-1 text-right text-label-sm font-normal text-on-surface-muted">
                Zajęte
              </th>
            </tr>
          </thead>
          <tbody>
            {fill.days.map((day) => (
              <tr key={day.date}>
                <th scope="row" className="text-left text-label-sm font-normal tabular-nums text-on-surface">
                  {formatDay(day.date)}
                </th>
                {day.blocks.map((item) => (
                  <BlockCell key={item.block} date={day.date} block={item.block} filled={item.filled} newActivityUrl={newActivityUrl} tall />
                ))}
                <td className={cx('text-right text-label-sm tabular-nums', filledCount(day) === 0 ? 'text-on-surface-muted' : 'text-on-surface')}>
                  {filledCount(day)}/{day.blocks.length}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-label-sm text-on-surface-muted">
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-[3px] bg-status-approved/75" aria-hidden="true" />
            są zajęcia
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-[3px] border border-dashed border-line" aria-hidden="true" />
            pusty blok{capabilities.canEdit && ', kliknij, żeby dodać zajęcia'}
          </span>
          {emptyDays > 0 && <span>Dni bez zajęć: {emptyDays}</span>}
        </p>
      </Panel>

      <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel title="Pokrycie celów" aside={coverage.length > 0 ? `pokryte ${coveredGoals} z ${coverage.length}` : undefined}>
          {coverage.length === 0 ? (
            <p className="text-body-md text-on-surface-muted">
              Plan nie ma jeszcze celów.{' '}
              <Link to={`${planUrl}/cele`} className={linkClass}>
                Przejdź do celów
              </Link>
            </p>
          ) : (
            <ul className="-mx-4 divide-y divide-line">
              {coverage.map((goal) => (
                <CoverageRow key={goal.goalId} goal={goal} nameTo={`${planUrl}/cele?cel=${goal.goalId}`} />
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Zadania kadry" aside={`${openTasks} do zrobienia · ${doneTasks} zrobione`}>
          {load.length === 0 ? (
            <p className="text-body-md text-on-surface-muted">
              W kadrze nie ma jeszcze nikogo.{' '}
              <Link to={`${planUrl}/kadra`} className={linkClass}>
                Dodaj kadrę
              </Link>
            </p>
          ) : (
            <ul className="flex flex-col gap-3.5">
              {load.map(({ member, open, done }) => (
                <li key={member.id} className="flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2 text-body-md text-on-surface">
                      <span className={cx('size-2.5 shrink-0 rounded-full', staffDotClass[member.color])} aria-hidden="true" />
                      <span className="truncate">{member.name}</span>
                    </span>
                    <span className="shrink-0 text-label-sm tabular-nums text-on-surface-muted">
                      <span className="text-on-surface">{open}</span> do zrobienia · {done} zrobione
                    </span>
                  </div>
                  <div className="flex h-2 gap-px overflow-hidden rounded-full bg-line" aria-hidden="true">
                    <span className={staffDotClass[member.color]} style={{ width: `${(open / largestLoad) * 100}%` }} />
                    <span className={cx('opacity-35', staffDotClass[member.color])} style={{ width: `${(done / largestLoad) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {load.length > 0 && <p className="mt-auto text-label-sm text-on-surface-muted">Pełny kolor to zadania do zrobienia, jaśniejszy to zrobione.</p>}
        </Panel>
      </div>
    </div>
  )
}
