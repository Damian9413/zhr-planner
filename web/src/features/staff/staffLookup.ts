import type { ActivityResponse, StaffColor, StaffMemberResponse } from '../../shared/api/types'
import { staffColors } from '../../shared/format/labels'

export type StaffById = Map<number, StaffMemberResponse>

export function staffById(staff: StaffMemberResponse[]): StaffById {
  return new Map(staff.map((member) => [member.id, member]))
}

export function responsibleStaff(activity: ActivityResponse, byId: StaffById) {
  return activity.responsibleStaffId === null ? undefined : byId.get(activity.responsibleStaffId)
}

// a person from the staff list wins over the free text
export function responsibleName(activity: ActivityResponse, byId: StaffById) {
  return responsibleStaff(activity, byId)?.name ?? activity.responsiblePerson
}

// the first color nobody has yet, after all eight it starts again
export function nextFreeColor(staff: StaffMemberResponse[]): StaffColor {
  const used = new Set(staff.map((member) => member.color))
  return staffColors.find((color) => !used.has(color)) ?? staffColors[staff.length % staffColors.length]
}
