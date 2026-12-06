import { z } from 'zod'
import type { StaffColor, StaffMemberRequest, StaffMemberResponse, StaffRole } from '../../shared/api/types'

const roles: [StaffRole, ...StaffRole[]] = ['Komendant', 'Obozny', 'Metodyczny']
const colors: [StaffColor, ...StaffColor[]] = ['Red', 'Orange', 'Amber', 'Green', 'Teal', 'Blue', 'Violet', 'Pink']

// same limits as StaffMemberRequest in the api
export const staffSchema = z.object({
  name: z.string().trim().min(1, 'Podaj imię i nazwisko.').max(100, 'Maksymalnie 100 znaków.'),
  role: z.enum(roles, { message: 'Wybierz rolę.' }),
  color: z.enum(colors, { message: 'Wybierz kolor.' }),
})

export type StaffFormValues = z.input<typeof staffSchema>

export function emptyStaff(color: StaffColor): StaffFormValues {
  return { name: '', role: 'Obozny', color }
}

export function staffToForm(member: StaffMemberResponse): StaffFormValues {
  return { name: member.name, role: member.role, color: member.color }
}

export function formToStaffRequest(values: StaffFormValues): StaffMemberRequest {
  return { name: values.name.trim(), role: values.role, color: values.color }
}
