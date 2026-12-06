import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { GoalResponse } from '../../../shared/api/types'
import { goalCategories, goalCategoryLabel } from '../../../shared/format/labels'
import { Input, Select, Textarea } from '../../../shared/ui/Input'
import { PanelFormFooter, SidePanel } from '../../../shared/ui/SidePanel'
import { useSaveGoal } from '../api'
import { emptyGoal, formToGoalRequest, goalSchema, goalToForm, type GoalFormValues } from '../schema'

const fields: (keyof GoalFormValues)[] = ['name', 'category', 'description']

const formId = 'goal-form'

export function GoalPanel({ planId, goal, onClose }: { planId: number; goal?: GoalResponse; onClose: () => void }) {
  const form = useForm<GoalFormValues>({ resolver: zodResolver(goalSchema), defaultValues: goal ? goalToForm(goal) : emptyGoal })
  const save = useSaveGoal(planId, goal?.id)
  const errors = form.formState.errors

  async function onSubmit(values: GoalFormValues) {
    try {
      await save.mutateAsync(formToGoalRequest(values))
      onClose()
    } catch (error) {
      applyFieldErrors(error, form.setError, fields)
    }
  }

  return (
    <SidePanel
      eyebrow="Cel planu"
      title={goal ? 'Edycja celu' : 'Nowy cel'}
      subtitle={goal?.name}
      footer={<PanelFormFooter formId={formId} submitLabel={goal ? 'Zapisz zmiany' : 'Dodaj cel'} pending={form.formState.isSubmitting} onCancel={onClose} />}
      onClose={onClose}
    >
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {formErrorText(save.error) && <p className="text-body-md text-status-changes">{formErrorText(save.error)}</p>}
        <Input id="name" label="Nazwa celu" error={errors.name?.message} {...form.register('name')} />
        <Select id="category" label="Kategoria" error={errors.category?.message} {...form.register('category')}>
          {goalCategories.map((category) => (
            <option key={category} value={category}>
              {goalCategoryLabel[category]}
            </option>
          ))}
        </Select>
        <Textarea id="description" label="Opis (opcjonalnie)" error={errors.description?.message} {...form.register('description')} />
      </form>
    </SidePanel>
  )
}
