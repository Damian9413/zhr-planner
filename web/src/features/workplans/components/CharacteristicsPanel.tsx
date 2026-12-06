import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { WorkPlanResponse } from '../../../shared/api/types'
import { Textarea } from '../../../shared/ui/Input'
import { PanelFormFooter, SidePanel } from '../../../shared/ui/SidePanel'
import { useUpdatePlan } from '../api'
import { characteristicsSchema, planWithCharacteristics } from '../schema'

type CharacteristicsValues = { characteristics: string }

const formId = 'characteristics-form'

// only one field of the plan, the rest goes back unchanged
export function CharacteristicsPanel({ plan, onClose }: { plan: WorkPlanResponse; onClose: () => void }) {
  const form = useForm<CharacteristicsValues>({
    resolver: zodResolver(characteristicsSchema),
    defaultValues: { characteristics: plan.characteristics ?? '' },
  })
  const update = useUpdatePlan(plan.id)
  const value = useWatch({ control: form.control, name: 'characteristics' })

  async function onSubmit(values: CharacteristicsValues) {
    try {
      await update.mutateAsync(planWithCharacteristics(plan, values.characteristics))
      onClose()
    } catch (error) {
      applyFieldErrors(error, form.setError, ['characteristics'])
    }
  }

  return (
    <SidePanel
      eyebrow="Notatki planu"
      title="Charakterystyka drużyny"
      subtitle={plan.name}
      footer={<PanelFormFooter formId={formId} submitLabel="Zapisz" pending={form.formState.isSubmitting} onCancel={onClose} />}
      onClose={onClose}
    >
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {formErrorText(update.error) && <p className="text-body-md text-status-changes">{formErrorText(update.error)}</p>}
        <Textarea
          id="characteristics"
          label="Charakterystyka"
          rows={14}
          maxLength={2000}
          hint={`${value.length}/2000 · kim jest drużyna i czego potrzebuje przed tym wyjazdem`}
          error={form.formState.errors.characteristics?.message}
          {...form.register('characteristics')}
        />
      </form>
    </SidePanel>
  )
}
