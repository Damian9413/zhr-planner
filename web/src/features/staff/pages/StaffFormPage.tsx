import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import { planCapabilities } from '../../../shared/access/planAccess'
import { ApiError } from '../../../shared/api/apiClient'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { StaffMemberResponse } from '../../../shared/api/types'
import { useAuth } from '../../../shared/auth/AuthContext'
import { staffRoleLabel, staffRoles } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { buttonClass } from '../../../shared/ui/buttonClass'
import { Card } from '../../../shared/ui/Card'
import { FormShell } from '../../../shared/ui/FormShell'
import { Input, Select } from '../../../shared/ui/Input'
import { useWorkPlan } from '../../workplans/api'
import { useSaveStaff, useStaff } from '../api'
import { emptyStaff, formToStaffRequest, staffSchema, staffToForm, type StaffFormValues } from '../schema'

const fields: (keyof StaffFormValues)[] = ['name', 'role']

function StaffForm({ planId, member }: { planId: number; member?: StaffMemberResponse }) {
  const navigate = useNavigate()
  const form = useForm<StaffFormValues>({ resolver: zodResolver(staffSchema), defaultValues: member ? staffToForm(member) : emptyStaff })
  const save = useSaveStaff(planId, member?.id)
  const errors = form.formState.errors
  const back = `/plany/${planId}/kadra`

  async function onSubmit(values: StaffFormValues) {
    try {
      await save.mutateAsync(formToStaffRequest(values))
      navigate(back)
    } catch (error) {
      // a duplicate name comes back as 409, so it goes on the name field
      if (error instanceof ApiError && error.status === 409) form.setError('name', { message: 'Ta osoba już jest w kadrze planu.' })
      else applyFieldErrors(error, form.setError, fields)
    }
  }

  const topError = save.error instanceof ApiError && save.error.status === 409 ? '' : formErrorText(save.error)

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <Card className="flex flex-col gap-5 p-6">
        {topError && <p className="text-body-md text-status-changes">{topError}</p>}
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_12rem]">
          <Input id="name" label="Imię i nazwisko" autoComplete="off" error={errors.name?.message} {...form.register('name')} />
          <Select id="role" label="Rola" error={errors.role?.message} {...form.register('role')}>
            {staffRoles.map((role) => (
              <option key={role} value={role}>
                {staffRoleLabel[role]}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex justify-end gap-2 border-t border-line pt-5">
          <Link to={back} className={buttonClass('secondary')}>
            Anuluj
          </Link>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {member ? 'Zapisz zmiany' : 'Dodaj osobę'}
          </Button>
        </div>
      </Card>
    </form>
  )
}

export function StaffFormPage() {
  const params = useParams()
  const planId = Number(params.id)
  const staffId = params.staffId === undefined ? undefined : Number(params.staffId)
  const { session } = useAuth()
  const plan = useWorkPlan(planId)
  const staff = useStaff(planId)
  const member = staff.data?.find((item) => item.id === staffId)

  if (!session) return null

  let content
  if (plan.isPending || staff.isPending) content = <p className="text-body-md text-on-surface-muted">Ładowanie…</p>
  else if (!plan.data || (staffId !== undefined && !member)) content = <p className="text-body-md">Nie ma takiej osoby albo nie masz do niej dostępu.</p>
  else if (!planCapabilities(session.role, plan.data.status).canEdit) content = <p className="text-body-md">Tego planu nie możesz teraz edytować.</p>
  else content = <StaffForm planId={planId} member={member} />

  return (
    <FormShell
      crumbs={[{ label: 'Plany', to: '/' }, { label: plan.data?.name ?? 'Plan', to: `/plany/${planId}/kadra` }, { label: member ? member.name : 'Nowa osoba' }]}
      title={member ? 'Edycja osoby z kadry' : 'Nowa osoba w kadrze'}
    >
      {content}
    </FormShell>
  )
}
