import type { WorkPlanStatus } from '../api/types'
import { workPlanStatusLabel } from '../format/labels'

const statusMark: Record<WorkPlanStatus, string> = {
  Draft: 'bg-status-draft',
  Submitted: 'bg-status-review',
  ChangesRequest: 'bg-status-changes',
  Approved: 'bg-status-approved',
}

// text says the status and the mark only helps the eye
export function StatusBadge({ status }: { status: WorkPlanStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm border border-line bg-surface px-2 py-1 text-label-sm text-on-surface">
      <span className={`size-1.5 shrink-0 rounded-[2px] ${statusMark[status]}`} aria-hidden="true" />
      {workPlanStatusLabel[status]}
    </span>
  )
}
