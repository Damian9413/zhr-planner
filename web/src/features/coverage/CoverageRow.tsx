import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { GoalCoverageResponse } from '../../shared/api/types'
import { cx } from '../../shared/ui/cx'
import { COVERAGE_THRESHOLD } from './coverage'

type CoverageRowProps = {
  goal: GoalCoverageResponse
  description?: string | null
  actions?: ReactNode
  nameTo?: string
}

// percent and isCovered come from the api, the ui never counts them
export function CoverageRow({ goal, description, actions, nameTo }: CoverageRowProps) {
  return (
    <li
      className={cx(
        'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3',
        actions ? 'sm:grid-cols-[minmax(0,1fr)_10rem_7.5rem_auto]' : 'sm:grid-cols-[minmax(0,1fr)_10rem_7.5rem]',
      )}
    >
      <div className="min-w-0">
        {nameTo ? (
          <Link
            to={nameTo}
            className="text-body-md text-on-surface underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {goal.name}
          </Link>
        ) : (
          <p className="text-body-md text-on-surface">{goal.name}</p>
        )}
        {description && <p className="mt-0.5 text-label-sm text-on-surface-muted">{description}</p>}
      </div>
      <div className="col-span-2 flex items-center gap-3 sm:col-span-1">
        <div
          role="progressbar"
          aria-label={`Pokrycie celu ${goal.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={goal.percent}
          className="h-1 flex-1 overflow-hidden rounded-full bg-line"
        >
          <div className={cx('h-full', goal.isCovered ? 'bg-status-approved' : 'bg-on-surface')} style={{ width: `${goal.percent}%` }} />
        </div>
        <span className="w-12 text-right text-label-sm text-on-surface-muted tabular-nums">
          {goal.weightSum}/{COVERAGE_THRESHOLD}
        </span>
      </div>
      <span
        className={cx(
          'row-start-1 col-start-2 inline-flex items-center justify-end gap-1 text-label-sm sm:col-start-3',
          goal.isCovered ? 'text-status-approved' : 'text-status-changes',
        )}
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          {goal.isCovered ? 'check_circle' : 'radio_button_unchecked'}
        </span>
        {goal.isCovered ? 'Pokryty' : 'Niepokryty'}
      </span>
      {actions && <div className="col-span-2 flex justify-end gap-1 sm:col-span-1">{actions}</div>}
    </li>
  )
}
