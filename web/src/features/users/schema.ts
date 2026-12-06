import { z } from 'zod'
import { placeForRole } from '../../shared/access/accountAccess'
import type { UpdateUserRequest, UserResponse, UserRole } from '../../shared/api/types'
import { displayNameField, emailField, newPasswordField } from '../account/schema'

const roles = ['Druzynowy', 'KomendaHufca', 'KomendantChoragwi'] as const satisfies readonly UserRole[]

// same limits as CreateUserRequest, email and password only matter for a new account
export function userSchema(isNew: boolean) {
  return z
    .object({
      email: isNew ? emailField : z.string(),
      password: isNew ? newPasswordField : z.string(),
      displayName: displayNameField,
      role: z.enum(roles),
      troopId: z.string(),
      hufiecId: z.string(),
    })
    .refine((values) => placeForRole(values.role) !== 'hufiec' || values.hufiecId !== '', { message: 'Wybierz hufiec.', path: ['hufiecId'] })
}

export type UserFormValues = z.input<ReturnType<typeof userSchema>>

export function emptyUser(hufiecId: number | undefined): UserFormValues {
  return { email: '', password: '', displayName: '', role: 'Druzynowy', troopId: '', hufiecId: hufiecId === undefined ? '' : String(hufiecId) }
}

export function userToForm(user: UserResponse): UserFormValues {
  return {
    email: user.email,
    password: '',
    displayName: user.displayName,
    role: user.role,
    troopId: user.troopId === null ? '' : String(user.troopId),
    hufiecId: user.hufiecId === null ? '' : String(user.hufiecId),
  }
}

// only the place that fits the role is sent, the other one is always null
export function formToUserRequest(values: UserFormValues): UpdateUserRequest {
  const place = placeForRole(values.role)
  return {
    displayName: values.displayName.trim(),
    role: values.role,
    troopId: place === 'troop' && values.troopId !== '' ? Number(values.troopId) : null,
    hufiecId: place === 'hufiec' ? Number(values.hufiecId) : null,
  }
}
