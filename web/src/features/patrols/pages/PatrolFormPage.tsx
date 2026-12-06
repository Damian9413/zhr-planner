import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import { planCapabilities } from '../../../shared/access/planAccess'
import { ApiError } from '../../../shared/api/apiClient'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { PatrolResponse } from '../../../shared/api/types'
import { useAuth } from '../../../shared/auth/AuthContext'
import { Button } from '../../../shared/ui/Button'
import { buttonClass } from '../../../shared/ui/buttonClass'
import { Card } from '../../../shared/ui/Card'
import { FormShell } from '../../../shared/ui/FormShell'
import { Input, Textarea } from '../../../shared/ui/Input'
import { useWorkPlan } from '../../workplans/api'
import { usePatrols, useSavePatrol } from '../api'
import { emptyPatrol, formToPatrolRequest, patrolSchema, patrolToForm, type PatrolFormValues } from '../schema'

const fields: (keyof PatrolFormValues)[] = ['name', 'memberCount', 'notes']

function PatrolForm({ planId, patrol }: { planId: number; patrol?: PatrolResponse }) {
  const navigate = useNavigate()
  const form = useForm<PatrolFormValues>({ resolver: zodResolver(patrolSchema), defaultValues: patrol ? patrolToForm(patrol) : emptyPatrol })
  const save = useSavePatrol(planId, patrol?.id)
  const errors = form.formState.errors
  const back = `/plany/${planId}/zastepy`

  async function onSubmit(values: PatrolFormValues) {
    try {
      await save.mutateAsync(formToPatrolRequest(values))
      navigate(back)
    } catch (error) {
      // a duplicate name comes back as 409, so it goes on the name field
      if (error instanceof ApiError && error.status === 409) form.setError('name', { message: 'Zastęp o tej nazwie już jest w planie.' })
      else applyFieldErrors(error, form.setError, fields)
    }
  }

  const topError = save.error instanceof ApiError && save.error.status === 409 ? '' : formErrorText(save.error)

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <Card className="flex flex-col gap-5 p-6">
        {topError && <p className="text-body-md text-status-changes">{topError}</p>}
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_10rem]">
          <Input id="name" label="Nazwa zastępu" error={errors.name?.message} {...form.register('name')} />
          <Input id="memberCount" type="number" min={1} max={100} label="Liczba osób" error={errors.memberCount?.message} {...form.register('memberCount')} />
        </div>
        <Textarea id="notes" label="Notatki (opcjonalnie)" error={errors.notes?.message} {...form.register('notes')} />
        <div className="flex justify-end gap-2 border-t border-line pt-5">
          <Link to={back} className={buttonClass('secondary')}>
            Anuluj
          </Link>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {patrol ? 'Zapisz zmiany' : 'Dodaj zastęp'}
          </Button>
        </div>
      </Card>
    </form>
  )
}

export function PatrolFormPage() {
  const params = useParams()
  const planId = Number(params.id)
  const patrolId = params.patrolId === undefined ? undefined : Number(params.patrolId)
  const { session } = useAuth()
  const plan = useWorkPlan(planId)
  const patrols = usePatrols(planId)
  const patrol = patrols.data?.find((item) => item.id === patrolId)

  if (!session) return null

  let content
  if (plan.isPending || patrols.isPending) content = <p className="text-body-md text-on-surface-muted">Ładowanie…</p>
  else if (!plan.data || (patrolId !== undefined && !patrol)) content = <p className="text-body-md">Nie ma takiego zastępu albo nie masz do niego dostępu.</p>
  else if (!planCapabilities(session.role, plan.data.status).canEdit) content = <p className="text-body-md">Tego planu nie możesz teraz edytować.</p>
  else content = <PatrolForm planId={planId} patrol={patrol} />

  return (
    <FormShell
      crumbs={[{ label: 'Plany', to: '/' }, { label: plan.data?.name ?? 'Plan', to: `/plany/${planId}/zastepy` }, { label: patrol ? patrol.name : 'Nowy zastęp' }]}
      title={patrol ? 'Edycja zastępu' : 'Nowy zastęp'}
    >
      {content}
    </FormShell>
  )
}
