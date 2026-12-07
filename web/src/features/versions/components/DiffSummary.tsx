import type { ReactNode } from 'react'
import type { WorkPlanSnapshotContent } from '../../../shared/api/types'
import { formatDateRange, tripTypeLabel } from '../../../shared/format/labels'
import { Card } from '../../../shared/ui/Card'
import { cx } from '../../../shared/ui/cx'
import { isEmptyDiff, type ChangeKind, type ItemChange, type PlanField, type SnapshotDiff } from '../diffSnapshots'
import {
  activityFieldLabel,
  changeKindLabel,
  goalFieldLabel,
  linkFieldLabel,
  patrolFieldLabel,
  planFieldLabel,
  staffFieldLabel,
} from '../labels'

const kindStyle: Record<ChangeKind, { icon: string; text: string }> = {
  added: { icon: 'add', text: 'text-status-approved' },
  removed: { icon: 'remove', text: 'text-status-changes' },
  changed: { icon: 'edit', text: 'text-status-review' },
}

// short fields show both values, long texts only say that they changed
function planValue(field: PlanField, plan: WorkPlanSnapshotContent) {
  if (field === 'name') return plan.name
  if (field === 'tripType') return tripTypeLabel[plan.tripType]
  if (field === 'dates') return formatDateRange(plan.startDate, plan.endDate)
  if (field === 'location') return plan.location ?? 'brak'
  return null
}

function KindLabel({ kind }: { kind: ChangeKind }) {
  const style = kindStyle[kind]
  return (
    <span className={cx('inline-flex w-28 shrink-0 items-center gap-1.5 text-label-sm', style.text)}>
      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
        {style.icon}
      </span>
      {changeKindLabel[kind]}
    </span>
  )
}

function Row({ kind, children }: { kind: ChangeKind; children: ReactNode }) {
  return (
    <li className="flex flex-col gap-1 border-t border-line px-4 py-2.5 first:border-t-0 sm:flex-row sm:items-baseline sm:gap-3">
      <KindLabel kind={kind} />
      <div className="min-w-0 text-body-md text-on-surface">{children}</div>
    </li>
  )
}

function ItemRows<F extends string>({ changes, labels }: { changes: ItemChange<F>[]; labels: Record<F, string> }) {
  return changes.map((change) => (
    <Row key={`${change.kind}-${change.previousName ?? ''}-${change.name}`} kind={change.kind}>
      {change.name}
      {change.previousName && <span className="text-on-surface-muted"> (wcześniej: {change.previousName})</span>}
      {change.fields.length > 0 && (
        <span className="block text-label-sm text-on-surface-muted">zmieniono: {change.fields.map((field) => labels[field]).join(', ')}</span>
      )}
    </Row>
  ))
}

type DiffSummaryProps = {
  title: string
  diff: SnapshotDiff
  before: WorkPlanSnapshotContent
  after: WorkPlanSnapshotContent
}

// one list of changes grouped by part of the plan, the status is said in text and not only in color
export function DiffSummary({ title, diff, before, after }: DiffSummaryProps) {
  const sections = [
    { title: 'Zajęcia', rows: <ItemRows changes={diff.activities} labels={activityFieldLabel} />, count: diff.activities.length },
    { title: 'Cele', rows: <ItemRows changes={diff.goals} labels={goalFieldLabel} />, count: diff.goals.length },
    { title: 'Zastępy', rows: <ItemRows changes={diff.patrols} labels={patrolFieldLabel} />, count: diff.patrols.length },
    { title: 'Kadra', rows: <ItemRows changes={diff.staff} labels={staffFieldLabel} />, count: diff.staff.length },
    { title: 'Linki', rows: <ItemRows changes={diff.links} labels={linkFieldLabel} />, count: diff.links.length },
  ].filter((section) => section.count > 0)

  return (
    <Card>
      <h2 className="border-b border-line px-4 py-3 text-label-lg">{title}</h2>
      {isEmptyDiff(diff) && <p className="px-4 py-6 text-body-md text-on-surface-muted">Brak zmian. Oba stany planu są takie same.</p>}

      {diff.plan.length > 0 && (
        <section aria-label="Plan">
          <h3 className="bg-surface-subtle px-4 py-2 text-label-sm text-on-surface-muted">Plan</h3>
          <ul>
            {diff.plan.map((field) => {
              const was = planValue(field, before)
              const is = planValue(field, after)
              return (
                <Row key={field} kind="changed">
                  {planFieldLabel[field]}
                  {was !== null && is !== null && (
                    <span className="block text-label-sm text-on-surface-muted">
                      było: {was}, jest: <span className="text-on-surface">{is}</span>
                    </span>
                  )}
                </Row>
              )
            })}
          </ul>
        </section>
      )}

      {sections.map((section) => (
        <section key={section.title} aria-label={section.title}>
          <h3 className="bg-surface-subtle px-4 py-2 text-label-sm text-on-surface-muted">
            {section.title} · <span className="tabular-nums">{section.count}</span>
          </h3>
          <ul>{section.rows}</ul>
        </section>
      ))}
    </Card>
  )
}
