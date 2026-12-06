import type { UserRole, WorkPlanStatus } from '../api/types'

export type PlanCapabilities = {
  canEdit: boolean
  canSubmit: boolean
  canRequestChanges: boolean
  canApprove: boolean
  canAddNote: boolean
  canAddressNote: boolean
  canDelete: boolean
}

// mirrors POST /api/workplans and the backend still decides
export function canCreatePlan(role: UserRole) {
  return role === 'Druzynowy'
}

// mirrors PlanAccessRules, WorkPlanStatusFlow and ReviewNoteRules
// the ui only hides buttons and the backend still decides
export function planCapabilities(role: UserRole, status: WorkPlanStatus): PlanCapabilities {
  const leader = role === 'Druzynowy'
  const komenda = role === 'KomendaHufca'
  const editable = status === 'Draft' || status === 'ChangesRequest'

  return {
    canEdit: leader && editable,
    canSubmit: leader && editable,
    canRequestChanges: komenda && status === 'Submitted',
    canApprove: komenda && status === 'Submitted',
    canAddNote: komenda && status === 'Submitted',
    canAddressNote: leader && status === 'ChangesRequest',
    canDelete: leader && status === 'Draft',
  }
}
