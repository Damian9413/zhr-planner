import type { UserRole, WorkPlanStatus } from '../api/types'

export type PlanCapabilities = {
  canEdit: boolean
  canSubmit: boolean
  canRequestChanges: boolean
  canApprove: boolean
  canAddNote: boolean
  canAddressNote: boolean
  canDelete: boolean
  canAddTask: boolean
  canChangeTask: boolean
}

// mirrors POST /api/workplans and the backend still decides
export function canCreatePlan(role: UserRole) {
  return role === 'Druzynowy'
}

// tells the user why the note form is hidden, mirrors ReviewNoteRules
export function noteHint(role: UserRole, status: WorkPlanStatus) {
  if (role === 'KomendaHufca') {
    if (status === 'Draft') return 'Uwagi dodasz, gdy drużynowy wyśle plan do weryfikacji.'
    if (status === 'Approved') return 'Plan jest zatwierdzony, uwagi są już tylko historią.'
    return null
  }
  if (role === 'Druzynowy') {
    if (status === 'ChangesRequest') return 'Odpowiedz na każdą uwagę i zamknij ją, potem wyślij plan ponownie.'
    if (status === 'Submitted') return 'Plan jest u komendy. Na uwagi odpowiesz, gdy wróci do poprawy.'
  }
  return null
}

// mirrors PlanAccessRules, WorkPlanStatusFlow, ReviewNoteRules and StaffTaskRules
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
    canAddNote: komenda && (status === 'Submitted' || status === 'ChangesRequest'),
    canAddressNote: leader && status === 'ChangesRequest',
    canDelete: leader && status === 'Draft',
    canAddTask: leader && editable,
    // tasks are ticked and changed also after approval
    canChangeTask: leader,
  }
}
