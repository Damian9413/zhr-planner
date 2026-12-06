import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import type { z } from 'zod'
import { canCreatePlan, planCapabilities } from '../../../shared/access/planAccess'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { TripType, WorkPlanResponse } from '../../../shared/api/types'
import { useAuth } from '../../../shared/auth/AuthContext'
import { tripTypeLabel } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { buttonClass } from '../../../shared/ui/buttonClass'
import { Card } from '../../../shared/ui/Card'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { Input, Select, Textarea } from '../../../shared/ui/Input'
import { useCreatePlan, useDeletePlan, useUpdatePlan, useWorkPlan } from '../api'
import { emptyPlan, formToPlanRequest, planSchema, planToForm, type PlanFormValues } from '../schema'

const tripTypes = Object.entries(tripTypeLabel) as [TripType, string][] // keys come from the TripType record

const fields: (keyof PlanFormValues)[] = ['name', 'tripType', 'startDate', 'endDate', 'location', 'dailySchedule', 'characteristics']

function Blocked({ text }: { text: string }) {
  return (
    <Card className="p-8">
      <p className="text-body-md text-on-surface">{text}</p>
      <Link to="/" className="mt-4 inline-block text-label-lg text-primary underline-offset-4 hover:underline">
        Wróć do planów
      </Link>
    </Card>
  )
}

function PlanForm({ plan, troopId }: { plan?: WorkPlanResponse; troopId: number }) {
  const navigate = useNavigate()
  const { session } = useAuth()
  const form = useForm<PlanFormValues, unknown, z.output<typeof planSchema>>({
    resolver: zodResolver(planSchema),
    defaultValues: plan ? planToForm(plan) : emptyPlan,
  })
  const create = useCreatePlan()
  const update = useUpdatePlan(plan?.id ?? 0)
  const remove = useDeletePlan(plan?.id ?? 0)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const saving = plan ? update : create
  const canDelete = plan !== undefined && session !== null && planCapabilities(session.role, plan.status).canDelete
  const errors = form.formState.errors

  async function onSubmit(values: z.output<typeof planSchema>) {
    const request = formToPlanRequest(values)
    try {
      const saved = plan ? await update.mutateAsync(request) : await create.mutateAsync({ ...request, troopId })
      navigate(`/plany/${saved.id}`)
    } catch (error) {
      applyFieldErrors(error, form.setError, fields)
    }
  }

  return (
    <>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <Card className="flex flex-col gap-5 p-6">
          {formErrorText(saving.error) && <p className="text-body-md text-status-changes">{formErrorText(saving.error)}</p>}
          <Input id="name" label="Nazwa planu" error={errors.name?.message} {...form.register('name')} />
          <div className="grid gap-5 md:grid-cols-2">
            <Select id="tripType" label="Forma wyjazdu" error={errors.tripType?.message} {...form.register('tripType')}>
              {tripTypes.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <Input id="location" label="Miejsce (opcjonalnie)" error={errors.location?.message} {...form.register('location')} />
            <Input id="startDate" type="date" label="Początek" error={errors.startDate?.message} {...form.register('startDate')} />
            <Input id="endDate" type="date" label="Koniec" error={errors.endDate?.message} {...form.register('endDate')} />
          </div>
          <Textarea
            id="dailySchedule"
            label="Plan dnia (opcjonalnie)"
            hint="Pobudka, posiłki, bloki zajęć i cisza nocna, jednym tekstem."
            error={errors.dailySchedule?.message}
            {...form.register('dailySchedule')}
          />
          <Textarea
            id="characteristics"
            label="Charakterystyka drużyny (opcjonalnie)"
            hint="Czego drużyna potrzebuje przed tym wyjazdem."
            error={errors.characteristics?.message}
            {...form.register('characteristics')}
          />
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            {canDelete ? (
              <Button variant="secondary" onClick={() => setConfirmDelete(true)}>
                Usuń plan
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Link to={plan ? `/plany/${plan.id}` : '/'} className={buttonClass('secondary')}>
                Anuluj
              </Link>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {plan ? 'Zapisz zmiany' : 'Utwórz plan'}
              </Button>
            </div>
          </div>
        </Card>
      </form>

      <ConfirmDialog
        open={confirmDelete}
        title="Usunąć plan?"
        confirmLabel="Usuń plan"
        pending={remove.isPending}
        error={formErrorText(remove.error)}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => remove.mutate(undefined, { onSuccess: () => navigate('/') })}
      >
        <p className="text-body-md text-on-surface-muted">Szkic zniknie razem z zajęciami, celami i zastępami. Tego nie da się cofnąć.</p>
      </ConfirmDialog>
    </>
  )
}

export function PlanFormPage() {
  const params = useParams()
  const editing = params.id !== undefined
  const planId = Number(params.id)
  const { session } = useAuth()
  const planQuery = useWorkPlan(planId, editing)

  if (!session) return null

  let content
  if (!editing) {
    content =
      canCreatePlan(session.role) && session.troopId !== null ? (
        <PlanForm troopId={session.troopId} />
      ) : (
        <Blocked text="Nowy plan może założyć tylko drużynowy swojej drużyny." />
      )
  } else if (planQuery.isPending) {
    content = <p className="text-body-md text-on-surface-muted">Ładowanie planu…</p>
  } else if (planQuery.isError) {
    content = <Blocked text="Nie ma takiego planu albo nie masz do niego dostępu." />
  } else if (!planCapabilities(session.role, planQuery.data.status).canEdit) {
    content = <Blocked text="Tego planu nie możesz teraz edytować. Plan wysłany lub zatwierdzony jest zablokowany." />
  } else {
    content = <PlanForm plan={planQuery.data} troopId={planQuery.data.troopId} />
  }

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <nav aria-label="Ścieżka" className="flex items-center gap-2 text-label-sm text-on-surface-muted">
        <Link to="/" className="hover:text-on-surface">
          Plany
        </Link>
        <span aria-hidden="true">›</span>
        {editing && planQuery.data ? (
          <>
            <Link to={`/plany/${planId}`} className="hover:text-on-surface">
              {planQuery.data.name}
            </Link>
            <span aria-hidden="true">›</span>
            <span className="text-on-surface">Edycja</span>
          </>
        ) : (
          <span className="text-on-surface">Nowy plan</span>
        )}
      </nav>
      <h1 className="font-display text-display-lg">{editing ? 'Edycja planu' : 'Nowy plan pracy'}</h1>
      {content}
    </div>
  )
}
