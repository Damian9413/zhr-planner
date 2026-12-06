import type { ActivityResponse, StaffMemberResponse } from '../../shared/api/types'

export function staffNames(staff: StaffMemberResponse[]) {
  return new Map(staff.map((member) => [member.id, member.name]))
}

// a person from the staff list wins over the free text
export function responsibleName(activity: ActivityResponse, names: Map<number, string>) {
  const fromStaff = activity.responsibleStaffId === null ? undefined : names.get(activity.responsibleStaffId)
  return fromStaff ?? activity.responsiblePerson
}
