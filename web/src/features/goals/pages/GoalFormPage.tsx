import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import { planCapabilities } from '../../../shared/access/planAccess'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { GoalResponse } from '../../../shared/api/types'
import { useAuth } from '../../../shared/auth/AuthContext'
import { goalCategories, goalCategoryLabel } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { buttonClass } from '../../../shared/ui/buttonClass'
import { Card } from '../../../shared/ui/Card'
import { FormShell } from '../../../shared/ui/FormShell'
import { Input, Select, Textarea } from '../../../shared/ui/Input'
import { useWorkPlan } from '../../workplans/api'
import { useGoals, useSaveGoal } from '../api'
import { emptyGoal, formToGoalRequest, goalSchema, goalToForm, type GoalFormValues } from '../schema'

const fields: (keyof GoalFormValues)[] = ['name', 'category', 'description']

function GoalForm({ planId, goal }: { planId: number; goal?: GoalResponse }) {
  const navigate = useNavigate()
  const form = useForm<GoalFormValues>({ resolver: zodResolver(goalSchema), defaultValues: goal ? goalToForm(goal) : emptyGoal })
  const save = useSaveGoal(planId, goal?.id)
  const errors = form.formState.errors
  const back = `/plany/${planId}/cele`

  async function onSubmit(values: GoalFormValues) {
    try {
      await save.mutateAsync(formToGoalRequest(values))
      navigate(back)
    } catch (error) {
      applyFieldErrors(error, form.setError, fields)
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <Card className="flex flex-col gap-5 p-6">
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
        <div className="flex justify-end gap-2 border-t border-line pt-5">
          <Link to={back} className={buttonClass('secondary')}>
            Anuluj
          </Link>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {goal ? 'Zapisz zmiany' : 'Dodaj cel'}
          </Button>
        </div>
      </Card>
    </form>
  )
}

export function GoalFormPage() {
  const params = useParams()
  const planId = Number(params.id)
  const goalId = params.goalId === undefined ? undefined : Number(params.goalId)
  const { session } = useAuth()
  const plan = useWorkPlan(planId)
  const goals = useGoals(planId)
  const goal = goals.data?.find((item) => item.id === goalId)

  if (!session) return null

  let content
  if (plan.isPending || goals.isPending) content = <p className="text-body-md text-on-surface-muted">Ładowanie…</p>
  else if (!plan.data || (goalId !== undefined && !goal)) content = <p className="text-body-md">Nie ma takiego celu albo nie masz do niego dostępu.</p>
  else if (!planCapabilities(session.role, plan.data.status).canEdit) content = <p className="text-body-md">Tego planu nie możesz teraz edytować.</p>
  else content = <GoalForm planId={planId} goal={goal} />

  return (
    <FormShell
      crumbs={[{ label: 'Plany', to: '/' }, { label: plan.data?.name ?? 'Plan', to: `/plany/${planId}/cele` }, { label: goal ? goal.name : 'Nowy cel' }]}
      title={goal ? 'Edycja celu' : 'Nowy cel'}
    >
      {content}
    </FormShell>
  )
}
