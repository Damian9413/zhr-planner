import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router'
import { AppLogo } from '../../../components/AppLogo'
import { ApiError, apiClient } from '../../../shared/api/apiClient'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { LoginResponse, RegisterRequest } from '../../../shared/api/types'
import { useAuth } from '../../../shared/auth/AuthContext'
import { Button } from '../../../shared/ui/Button'
import { Input } from '../../../shared/ui/Input'
import { registerSchema, type RegisterFormValues } from '../../account/schema'
import { AuthLayout } from '../components/AuthLayout'

const fields: (keyof RegisterFormValues)[] = ['email', 'displayName', 'password']

// anyone can make an account, it sees no plans until komenda gives it a troop
export function RegisterPage() {
  const { session, signIn } = useAuth()
  const navigate = useNavigate()
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', displayName: '', password: '', repeat: '' },
  })
  const errors = form.formState.errors

  // after the account is made the user logs in at once with the same password
  async function onSubmit(values: RegisterFormValues) {
    const request: RegisterRequest = { email: values.email.trim(), displayName: values.displayName.trim(), password: values.password }
    try {
      await apiClient('/api/auth/register', { method: 'POST', body: request })
      const login = await apiClient<LoginResponse>('/api/auth/login', { method: 'POST', body: { email: request.email, password: request.password } })
      signIn(login, request.email.toLowerCase())
      navigate('/', { replace: true })
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        form.setError('email', { message: 'Konto z tym adresem już istnieje.' })
        return
      }
      applyFieldErrors(error, form.setError, fields)
      const text = formErrorText(error)
      if (text !== '') form.setError('root', { message: text })
    }
  }

  if (session) return <Navigate to="/" replace />

  return (
    <AuthLayout>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex w-full max-w-[420px] flex-col gap-8">
        <AppLogo />
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-headline-lg">Załóż konto</h1>
          <p className="text-body-md text-on-surface-muted">
            Po założeniu konta hufcowy przypisze cię do drużyny. Do tego czasu nie zobaczysz żadnych planów.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <Input id="email" type="email" label="Adres e-mail" autoComplete="email" error={errors.email?.message} {...form.register('email')} />
          <Input
            id="displayName"
            label="Imię i nazwisko"
            autoComplete="name"
            hint="Tak zobaczy cię komenda hufca."
            error={errors.displayName?.message}
            {...form.register('displayName')}
          />
          <Input
            id="password"
            type="password"
            label="Hasło"
            autoComplete="new-password"
            hint="Co najmniej 8 znaków."
            error={errors.password?.message}
            {...form.register('password')}
          />
          <Input id="repeat" type="password" label="Powtórz hasło" autoComplete="new-password" error={errors.repeat?.message} {...form.register('repeat')} />
          {errors.root?.message && <p className="text-body-md text-status-changes">{errors.root.message}</p>}
          <Button type="submit" disabled={form.formState.isSubmitting} className="mt-2 w-full py-3">
            {form.formState.isSubmitting ? 'Zakładanie konta…' : 'Załóż konto'}
          </Button>
          <p className="text-center text-body-md text-on-surface-muted">
            Masz już konto?{' '}
            <Link to="/logowanie" className="text-on-surface underline underline-offset-4 hover:text-primary">
              Zaloguj się
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  )
}
