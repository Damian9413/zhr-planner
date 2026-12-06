import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { applyFieldErrors, formErrorText } from '../../shared/api/formErrors'
import type { ActivityResponse, StaffMemberResponse, StaffTaskResponse } from '../../shared/api/types'
import { staffRoleLabel } from '../../shared/format/labels'
import { Input, Select } from '../../shared/ui/Input'
import { PanelFormFooter, SidePanel } from '../../shared/ui/SidePanel'
import { cellLabel } from '../reviews/notes'
import { useSaveTask } from './api'
import { emptyTask, formToTaskRequest, taskSchema, taskToForm, type TaskFormValues } from './schema'

const fields: (keyof TaskFormValues)[] = ['text', 'staffMemberId', 'activityId']

const formId = 'task-form'

type TaskPanelProps = {
  planId: number
  task?: StaffTaskResponse
  staff: StaffMemberResponse[]
  activities: ActivityResponse[]
  defaultStaffId: string
  onClose: () => void
}

export function TaskPanel({ planId, task, staff, activities, defaultStaffId, onClose }: TaskPanelProps) {
  const form = useForm<TaskFormValues>({ resolver: zodResolver(taskSchema), defaultValues: task ? taskToForm(task) : emptyTask(defaultStaffId) })
  const save = useSaveTask(planId, task?.id)
  const errors = form.formState.errors

  async function onSubmit(values: TaskFormValues) {
    try {
      await save.mutateAsync(formToTaskRequest(values))
      onClose()
    } catch (error) {
      applyFieldErrors(error, form.setError, fields)
    }
  }

  return (
    <SidePanel
      eyebrow="Zadanie kadry"
      title={task ? 'Edycja zadania' : 'Nowe zadanie'}
      subtitle={task?.text}
      footer={<PanelFormFooter formId={formId} submitLabel={task ? 'Zapisz zmiany' : 'Dodaj zadanie'} pending={form.formState.isSubmitting} onCancel={onClose} />}
      onClose={onClose}
    >
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {formErrorText(save.error) && <p className="text-body-md text-status-changes">{formErrorText(save.error)}</p>}
        <Input id="text" label="Co trzeba zrobić" autoComplete="off" error={errors.text?.message} {...form.register('text')} />
        <Select id="staffMemberId" label="Kto" error={errors.staffMemberId?.message} {...form.register('staffMemberId')}>
          <option value="">Wybierz osobę</option>
          {staff.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name} ({staffRoleLabel[member.role]})
            </option>
          ))}
        </Select>
        <Select id="activityId" label="Do zajęć (opcjonalnie)" error={errors.activityId?.message} {...form.register('activityId')}>
          <option value="">Bez zajęć</option>
          {activities.map((activity) => (
            <option key={activity.id} value={activity.id}>
              {activity.name} · {cellLabel(activity.startDate, activity.startBlock)}
            </option>
          ))}
        </Select>
      </form>
    </SidePanel>
  )
}
