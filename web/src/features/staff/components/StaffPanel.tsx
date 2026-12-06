import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { ApiError } from '../../../shared/api/apiClient'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { StaffColor, StaffMemberResponse } from '../../../shared/api/types'
import { staffRoleLabel, staffRoles } from '../../../shared/format/labels'
import { Input, Select } from '../../../shared/ui/Input'
import { PanelFormFooter, SidePanel } from '../../../shared/ui/SidePanel'
import { useSaveStaff } from '../api'
import { emptyStaff, formToStaffRequest, staffSchema, staffToForm, type StaffFormValues } from '../schema'
import { ColorPicker } from './ColorPicker'

const fields: (keyof StaffFormValues)[] = ['name', 'role', 'color']

const formId = 'staff-form'

type StaffPanelProps = {
  planId: number
  member?: StaffMemberResponse
  freeColor: StaffColor
  onClose: () => void
}

export function StaffPanel({ planId, member, freeColor, onClose }: StaffPanelProps) {
  const form = useForm<StaffFormValues>({ resolver: zodResolver(staffSchema), defaultValues: member ? staffToForm(member) : emptyStaff(freeColor) })
  const color = useWatch({ control: form.control, name: 'color' })
  const save = useSaveStaff(planId, member?.id)
  const errors = form.formState.errors

  async function onSubmit(values: StaffFormValues) {
    try {
      await save.mutateAsync(formToStaffRequest(values))
      onClose()
    } catch (error) {
      // a duplicate name comes back as 409, so it goes on the name field
      if (error instanceof ApiError && error.status === 409) form.setError('name', { message: 'Ta osoba już jest w kadrze planu.' })
      else applyFieldErrors(error, form.setError, fields)
    }
  }

  const topError = save.error instanceof ApiError && save.error.status === 409 ? '' : formErrorText(save.error)

  return (
    <SidePanel
      eyebrow="Kadra"
      title={member ? 'Edycja osoby z kadry' : 'Nowa osoba w kadrze'}
      subtitle={member?.name}
      footer={<PanelFormFooter formId={formId} submitLabel={member ? 'Zapisz zmiany' : 'Dodaj osobę'} pending={form.formState.isSubmitting} onCancel={onClose} />}
      onClose={onClose}
    >
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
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
        <ColorPicker value={color} error={errors.color?.message} field={form.register('color')} />
      </form>
    </SidePanel>
  )
}
