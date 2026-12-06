import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import type { z } from 'zod'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { TripType, WorkPlanResponse } from '../../../shared/api/types'
import { tripTypeLabel } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { Input, Select, Textarea } from '../../../shared/ui/Input'
import { PanelFormFooter, SidePanel } from '../../../shared/ui/SidePanel'
import { useCreatePlan, useDeletePlan, useUpdatePlan } from '../api'
import { emptyPlan, formToPlanRequest, planSchema, planToForm, type PlanFormValues } from '../schema'

const tripTypes = Object.entries(tripTypeLabel) as [TripType, string][] // keys come from the TripType record

const fields: (keyof PlanFormValues)[] = ['name', 'tripType', 'startDate', 'endDate', 'location', 'dailySchedule']

const formId = 'plan-form'

type PlanPanelProps = {
  plan?: WorkPlanResponse
  troopId: number
  canDelete?: boolean
  onClose: () => void
}

// a new plan opens its page after saving, an edit just closes the panel
export function PlanPanel({ plan, troopId, canDelete = false, onClose }: PlanPanelProps) {
  const navigate = useNavigate()
  const form = useForm<PlanFormValues, unknown, z.output<typeof planSchema>>({
    resolver: zodResolver(planSchema),
    defaultValues: plan ? planToForm(plan) : emptyPlan,
  })
  const create = useCreatePlan()
  const update = useUpdatePlan(plan?.id ?? 0)
  const remove = useDeletePlan()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const saving = plan ? update : create
  const errors = form.formState.errors

  async function onSubmit(values: z.output<typeof planSchema>) {
    const request = formToPlanRequest(values)
    try {
      if (plan) {
        await update.mutateAsync(request)
        onClose()
      } else {
        const saved = await create.mutateAsync({ ...request, troopId })
        navigate(`/plany/${saved.id}`)
      }
    } catch (error) {
      applyFieldErrors(error, form.setError, fields)
    }
  }

  const footer = (
    <PanelFormFooter
      formId={formId}
      submitLabel={plan ? 'Zapisz zmiany' : 'Utwórz plan'}
      pending={form.formState.isSubmitting}
      onCancel={onClose}
      start={
        canDelete && (
          <Button variant="ghost" onClick={() => setConfirmDelete(true)}>
            Usuń plan
          </Button>
        )
      }
    />
  )

  return (
    <SidePanel eyebrow="Plan pracy" title={plan ? 'Edycja planu' : 'Nowy plan pracy'} subtitle={plan?.name} footer={footer} onClose={onClose}>
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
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
      </form>

      <ConfirmDialog
        open={confirmDelete}
        title="Usunąć plan?"
        confirmLabel="Usuń plan"
        confirmTwice
        pending={remove.isPending}
        error={formErrorText(remove.error)}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => plan && remove.mutate(plan.id, { onSuccess: () => navigate('/') })}
      >
        <p className="text-body-md text-on-surface-muted">Szkic zniknie razem z zajęciami, celami i zastępami. Tego nie da się cofnąć.</p>
      </ConfirmDialog>
    </SidePanel>
  )
}
