import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { ApiError } from '../../../shared/api/apiClient'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { PatrolResponse } from '../../../shared/api/types'
import { Input, Textarea } from '../../../shared/ui/Input'
import { PanelFormFooter, SidePanel } from '../../../shared/ui/SidePanel'
import { useSavePatrol } from '../api'
import { emptyPatrol, formToPatrolRequest, patrolSchema, patrolToForm, type PatrolFormValues } from '../schema'

const fields: (keyof PatrolFormValues)[] = ['name', 'memberCount', 'leaderName', 'notes']

const formId = 'patrol-form'

export function PatrolPanel({ planId, patrol, onClose }: { planId: number; patrol?: PatrolResponse; onClose: () => void }) {
  const form = useForm<PatrolFormValues>({ resolver: zodResolver(patrolSchema), defaultValues: patrol ? patrolToForm(patrol) : emptyPatrol })
  const save = useSavePatrol(planId, patrol?.id)
  const errors = form.formState.errors

  async function onSubmit(values: PatrolFormValues) {
    try {
      await save.mutateAsync(formToPatrolRequest(values))
      onClose()
    } catch (error) {
      // a duplicate name comes back as 409, so it goes on the name field
      if (error instanceof ApiError && error.status === 409) form.setError('name', { message: 'Zastęp o tej nazwie już jest w planie.' })
      else applyFieldErrors(error, form.setError, fields)
    }
  }

  const topError = save.error instanceof ApiError && save.error.status === 409 ? '' : formErrorText(save.error)

  return (
    <SidePanel
      eyebrow="Zastęp"
      title={patrol ? 'Edycja zastępu' : 'Nowy zastęp'}
      subtitle={patrol?.name}
      footer={<PanelFormFooter formId={formId} submitLabel={patrol ? 'Zapisz zmiany' : 'Dodaj zastęp'} pending={form.formState.isSubmitting} onCancel={onClose} />}
      onClose={onClose}
    >
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {topError && <p className="text-body-md text-status-changes">{topError}</p>}
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_10rem]">
          <Input id="name" label="Nazwa zastępu" error={errors.name?.message} {...form.register('name')} />
          <Input id="memberCount" type="number" min={1} max={100} label="Liczba osób" error={errors.memberCount?.message} {...form.register('memberCount')} />
        </div>
        <Input
          id="leaderName"
          label="Zastępowy (opcjonalnie)"
          autoComplete="off"
          hint="Tylko imię albo pseudonim, bez nazwiska. To dane harcerza."
          error={errors.leaderName?.message}
          {...form.register('leaderName')}
        />
        <Textarea id="notes" label="Notatki (opcjonalnie)" error={errors.notes?.message} {...form.register('notes')} />
      </form>
    </SidePanel>
  )
}
