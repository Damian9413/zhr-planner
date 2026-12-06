import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { UserResponse } from '../../../shared/api/types'
import { Input } from '../../../shared/ui/Input'
import { PanelFormFooter, SidePanel } from '../../../shared/ui/SidePanel'
import { useUpdateProfile } from '../api'
import { profileSchema, type ProfileFormValues } from '../schema'

const fields: (keyof ProfileFormValues)[] = ['displayName', 'nickname']
const formId = 'profile-form'

export function ProfilePanel({ me, onClose }: { me: UserResponse; onClose: () => void }) {
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName: me.displayName, nickname: me.nickname ?? '' },
  })
  const save = useUpdateProfile()
  const errors = form.formState.errors

  async function onSubmit(values: ProfileFormValues) {
    const nickname = values.nickname.trim()
    try {
      await save.mutateAsync({ displayName: values.displayName.trim(), nickname: nickname === '' ? null : nickname })
      onClose()
    } catch (error) {
      applyFieldErrors(error, form.setError, fields)
    }
  }

  const topError = formErrorText(save.error)

  return (
    <SidePanel
      eyebrow="Ustawienia"
      title="Twoje dane"
      subtitle={me.email}
      footer={<PanelFormFooter formId={formId} submitLabel="Zapisz zmiany" pending={form.formState.isSubmitting} onCancel={onClose} />}
      onClose={onClose}
    >
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {topError && <p className="text-body-md text-status-changes">{topError}</p>}
        <Input id="displayName" label="Imię i nazwisko" autoComplete="name" error={errors.displayName?.message} {...form.register('displayName')} />
        <Input
          id="nickname"
          label="Pseudonim (opcjonalnie)"
          autoComplete="nickname"
          hint="Gdy go podasz, pokażemy go w nagłówku zamiast nazwy."
          error={errors.nickname?.message}
          {...form.register('nickname')}
        />
      </form>
    </SidePanel>
  )
}
