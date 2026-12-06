import { z } from 'zod'

// same limits as RegisterRequest, UpdateProfileRequest and ChangePasswordRequest
export const displayNameField = z.string().trim().min(1, 'Podaj imię i nazwisko albo nazwę.').max(100, 'Maksymalnie 100 znaków.')
export const newPasswordField = z.string().min(8, 'Hasło musi mieć co najmniej 8 znaków.').max(200, 'Maksymalnie 200 znaków.')
export const emailField = z.string().trim().min(1, 'Podaj adres e-mail.').max(200, 'Maksymalnie 200 znaków.').pipe(z.email('Podaj poprawny adres e-mail.'))

// the repeat field only saves the user from a typo, the backend does not see it
const samePassword = (values: { password: string; repeat: string }) => values.password === values.repeat
const repeatError = { message: 'Hasła się różnią.', path: ['repeat'] }

export const registerSchema = z
  .object({ email: emailField, displayName: displayNameField, password: newPasswordField, repeat: z.string() })
  .refine(samePassword, repeatError)

export type RegisterFormValues = z.input<typeof registerSchema>

export const profileSchema = z.object({
  displayName: displayNameField,
  nickname: z.string().trim().max(50, 'Maksymalnie 50 znaków.'),
})

export type ProfileFormValues = z.input<typeof profileSchema>

export const passwordSchema = z
  .object({ currentPassword: z.string().min(1, 'Podaj obecne hasło.'), password: newPasswordField, repeat: z.string() })
  .refine(samePassword, repeatError)

export type PasswordFormValues = z.input<typeof passwordSchema>
