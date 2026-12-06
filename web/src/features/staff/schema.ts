import { z } from 'zod'
import type { StaffMemberRequest, StaffMemberResponse, StaffRole } from '../../shared/api/types'

const roles: [StaffRole, ...StaffRole[]] = ['Komendant', 'Obozny', 'Metodyczny']

// same limits as StaffMemberRequest in the api
export const staffSchema = z.object({
  name: z.string().trim().min(1, 'Podaj imię i nazwisko.').max(100, 'Maksymalnie 100 znaków.'),
  role: z.enum(roles, { message: 'Wybierz rolę.' }),
})

export type StaffFormValues = z.input<typeof staffSchema>

export const emptyStaff: StaffFormValues = { name: '', role: 'Obozny' }

export function staffToForm(member: StaffMemberResponse): StaffFormValues {
  return { name: member.name, role: member.role }
}

export function formToStaffRequest(values: StaffFormValues): StaffMemberRequest {
  return { name: values.name.trim(), role: values.role }
}
