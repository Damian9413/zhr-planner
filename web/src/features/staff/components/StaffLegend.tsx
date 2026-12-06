import type { StaffMemberResponse } from '../../../shared/api/types'
import { staffRoleLabel } from '../../../shared/format/labels'
import { cx } from '../../../shared/ui/cx'
import { staffDotClass } from '../staffColors'

// which color belongs to whom, the card itself also shows the name
export function StaffLegend({ staff }: { staff: StaffMemberResponse[] }) {
  if (staff.length === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-label-sm text-on-surface-muted">
      <span>Kadra:</span>
      <ul className="contents">
        {staff.map((member) => (
          <li key={member.id} className="flex items-center gap-1.5">
            <span className={cx('size-2.5 rounded-full', staffDotClass[member.color])} aria-hidden="true" />
            <span className="text-on-surface">{member.name}</span>
            <span>({staffRoleLabel[member.role]})</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
