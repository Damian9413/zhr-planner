import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { planCapabilities } from '../../../shared/access/planAccess'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { ActivityResponse, ScheduleBlock, WorkPlanResponse } from '../../../shared/api/types'
import { useAuth } from '../../../shared/auth/AuthContext'
import { scheduleBlockLabel } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { buttonClass } from '../../../shared/ui/buttonClass'
import { Card } from '../../../shared/ui/Card'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { Input, Select, Textarea } from '../../../shared/ui/Input'
import { ActivityGoals } from '../../goals/components/ActivityGoals'
import { useActivities, useWorkPlan } from '../../workplans/api'
import { scheduleBlocks } from '../../workplans/schedule'
import { useDeleteActivity, useSaveActivity } from '../api'
import { activityToForm, emptyActivity, formToActivityRequest, makeActivitySchema, type ActivityFormValues } from '../schema'

const fields: (keyof ActivityFormValues)[] = [
  'name',
  'description',
  'startDate',
  'startBlock',
  'endDate',
  'endBlock',
  'startTime',
  'endTime',
  'location',
  'neededItems',
  'helperCount',
  'responsiblePerson',
  'safetyNotes',
]

function readBlock(value: string | null): ScheduleBlock {
  return scheduleBlocks.find((block) => block === value) ?? 'First'
}

function BlockOptions() {
  return scheduleBlocks.map((block) => (
    <option key={block} value={block}>
      {scheduleBlockLabel[block]}
    </option>
  ))
}

function ActivityForm({ plan, activity, defaults }: { plan: WorkPlanResponse; activity?: ActivityResponse; defaults: ActivityFormValues }) {
  const navigate = useNavigate()
  const schema = useMemo(() => makeActivitySchema(plan.startDate, plan.endDate), [plan.startDate, plan.endDate])
  const form = useForm<ActivityFormValues>({ resolver: zodResolver(schema), defaultValues: defaults })
  const save = useSaveActivity(plan.id, activity?.id)
  const remove = useDeleteActivity(plan.id, activity?.id ?? 0)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const errors = form.formState.errors
  const back = `/plany/${plan.id}`
  const dayLimits = { min: plan.startDate, max: plan.endDate }

  async function onSubmit(values: ActivityFormValues) {
    try {
      await save.mutateAsync(formToActivityRequest(values))
      navigate(back)
    } catch (error) {
      applyFieldErrors(error, form.setError, fields)
    }
  }

  return (
    <>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <Card className="flex flex-col gap-5 p-6">
          {formErrorText(save.error) && <p className="text-body-md text-status-changes">{formErrorText(save.error)}</p>}
          <Input id="name" label="Nazwa zajęć" error={errors.name?.message} {...form.register('name')} />

          <fieldset className="grid gap-5 md:grid-cols-2">
            <legend className="mb-3 text-label-lg">Kiedy</legend>
            <Input id="startDate" type="date" label="Dzień startu" {...dayLimits} error={errors.startDate?.message} {...form.register('startDate')} />
            <Select id="startBlock" label="Blok startu" error={errors.startBlock?.message} {...form.register('startBlock')}>
              <BlockOptions />
            </Select>
            <Input id="endDate" type="date" label="Dzień końca" {...dayLimits} error={errors.endDate?.message} {...form.register('endDate')} />
            <Select id="endBlock" label="Blok końca" error={errors.endBlock?.message} {...form.register('endBlock')}>
              <BlockOptions />
            </Select>
            <Input id="startTime" type="time" label="Godzina startu (opcjonalnie)" error={errors.startTime?.message} {...form.register('startTime')} />
            <Input id="endTime" type="time" label="Godzina końca (opcjonalnie)" error={errors.endTime?.message} {...form.register('endTime')} />
          </fieldset>

          <div className="grid gap-5 md:grid-cols-2">
            <Input id="responsiblePerson" label="Osoba odpowiedzialna" error={errors.responsiblePerson?.message} {...form.register('responsiblePerson')} />
            <Input
              id="helperCount"
              type="number"
              min={0}
              max={100}
              label="Liczba pomocników"
              error={errors.helperCount?.message}
              {...form.register('helperCount')}
            />
            <Input id="location" label="Miejsce (opcjonalnie)" error={errors.location?.message} {...form.register('location')} />
          </div>
          <Textarea id="description" label="Opis (opcjonalnie)" error={errors.description?.message} {...form.register('description')} />
          <Textarea id="neededItems" label="Potrzebne rzeczy (opcjonalnie)" error={errors.neededItems?.message} {...form.register('neededItems')} />
          <Textarea id="safetyNotes" label="Bezpieczeństwo (opcjonalnie)" error={errors.safetyNotes?.message} {...form.register('safetyNotes')} />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            {activity ? (
              <Button variant="secondary" onClick={() => setConfirmDelete(true)}>
                Usuń zajęcia
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Link to={back} className={buttonClass('secondary')}>
                Anuluj
              </Link>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {activity ? 'Zapisz zmiany' : 'Dodaj zajęcia'}
              </Button>
            </div>
          </div>
        </Card>
      </form>

      <ConfirmDialog
        open={confirmDelete}
        title="Usunąć zajęcia?"
        confirmLabel="Usuń zajęcia"
        pending={remove.isPending}
        error={formErrorText(remove.error)}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => remove.mutate(undefined, { onSuccess: () => navigate(back) })}
      >
        <p className="text-body-md text-on-surface-muted">Powiązania z celami znikną. Uwagi komendy do tych zajęć zostaną w historii.</p>
      </ConfirmDialog>
    </>
  )
}

export function ActivityFormPage() {
  const params = useParams()
  const [searchParams] = useSearchParams()
  const planId = Number(params.id)
  const activityId = params.activityId === undefined ? undefined : Number(params.activityId)
  const { session } = useAuth()
  const planQuery = useWorkPlan(planId)
  const activitiesQuery = useActivities(planId)

  if (!session) return null

  const plan = planQuery.data
  const activity = activitiesQuery.data?.find((item) => item.id === activityId)
  let content

  if (planQuery.isPending || (activityId !== undefined && activitiesQuery.isPending)) {
    content = <p className="text-body-md text-on-surface-muted">Ładowanie…</p>
  } else if (!plan || (activityId !== undefined && !activity)) {
    content = <p className="text-body-md text-on-surface">Nie ma takich zajęć albo nie masz do nich dostępu.</p>
  } else if (!planCapabilities(session.role, plan.status).canEdit) {
    content = <p className="text-body-md text-on-surface">Tego planu nie możesz teraz edytować.</p>
  } else {
    const date = searchParams.get('data') ?? plan.startDate
    const defaults = activity ? activityToForm(activity) : emptyActivity(date, readBlock(searchParams.get('blok')))
    content = (
      <>
        <ActivityForm plan={plan} activity={activity} defaults={defaults} />
        {activity && <ActivityGoals planId={plan.id} activityId={activity.id} />}
      </>
    )
  }

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <nav aria-label="Ścieżka" className="flex items-center gap-2 text-label-sm text-on-surface-muted">
        <Link to="/" className="hover:text-on-surface">
          Plany
        </Link>
        <span aria-hidden="true">›</span>
        <Link to={`/plany/${planId}`} className="hover:text-on-surface">
          {plan?.name ?? 'Plan'}
        </Link>
        <span aria-hidden="true">›</span>
        <span className="text-on-surface">{activity ? activity.name : 'Nowe zajęcia'}</span>
      </nav>
      <h1 className="font-display text-display-lg">{activity ? 'Edycja zajęć' : 'Nowe zajęcia'}</h1>
      {content}
    </div>
  )
}
