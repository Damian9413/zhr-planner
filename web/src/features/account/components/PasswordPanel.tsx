import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { ApiError } from '../../../shared/api/apiClient'
import { formErrorText } from '../../../shared/api/formErrors'
import { Input } from '../../../shared/ui/Input'
import { PanelFormFooter, SidePanel } from '../../../shared/ui/SidePanel'
import { useChangePassword } from '../api'
import { passwordSchema, type PasswordFormValues } from '../schema'

const formId = 'password-form'

export function PasswordPanel({ onDone, onClose }: { onDone: () => void; onClose: () => void }) {
  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', password: '', repeat: '' },
  })
  const change = useChangePassword()
  const errors = form.formState.errors

  async function onSubmit(values: PasswordFormValues) {
    try {
      await change.mutateAsync({ currentPassword: values.currentPassword, newPassword: values.password })
      onDone()
    } catch (error) {
      // the api checks the old password and answers 400 on currentPassword or newPassword
      if (!(error instanceof ApiError)) return
      if (error.fieldErrors.currentPassword) form.setError('currentPassword', { message: 'Obecne hasło jest błędne.' })
      if (error.fieldErrors.newPassword?.[0]) form.setError('password', { message: error.fieldErrors.newPassword[0] })
    }
  }

  const topError = formErrorText(change.error)

  return (
    <SidePanel
      eyebrow="Ustawienia"
      title="Zmiana hasła"
      footer={<PanelFormFooter formId={formId} submitLabel="Zmień hasło" pending={form.formState.isSubmitting} onCancel={onClose} />}
      onClose={onClose}
    >
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {topError && <p className="text-body-md text-status-changes">{topError}</p>}
        <Input
          id="currentPassword"
          type="password"
          label="Obecne hasło"
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...form.register('currentPassword')}
        />
        <Input
          id="password"
          type="password"
          label="Nowe hasło"
          autoComplete="new-password"
          hint="Co najmniej 8 znaków."
          error={errors.password?.message}
          {...form.register('password')}
        />
        <Input id="repeat" type="password" label="Powtórz nowe hasło" autoComplete="new-password" error={errors.repeat?.message} {...form.register('repeat')} />
      </form>
    </SidePanel>
  )
}
