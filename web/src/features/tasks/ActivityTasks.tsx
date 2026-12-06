import { useState, type FormEvent } from 'react'
import type { PlanCapabilities } from '../../shared/access/planAccess'
import { formErrorText, serverFieldErrors } from '../../shared/api/formErrors'
import type { StaffMemberResponse } from '../../shared/api/types'
import { Button } from '../../shared/ui/Button'
import { cx } from '../../shared/ui/cx'
import { Input, Select } from '../../shared/ui/Input'
import { panelItem, usePanelParam } from '../../shared/ui/usePanelParam'
import { staffDotClass } from '../staff/staffColors'
import { staffById } from '../staff/staffLookup'
import { useActivities } from '../workplans/api'
import { useSaveTask, useTasks } from './api'
import { formToTaskRequest, taskSchema } from './schema'
import { TaskList } from './TaskList'
import { TaskPanel } from './TaskPanel'

type ActivityTasksProps = {
  planId: number
  activityId: number
  staff: StaffMemberResponse[]
  capabilities: PlanCapabilities
}

// tasks of one activity, a task added here shows in the staff tab too
// the edit panel opens on top of the activity panel, so the leader stays in the schedule
export function ActivityTasks({ planId, activityId, staff, capabilities }: ActivityTasksProps) {
  const tasks = (useTasks(planId).data ?? []).filter((task) => task.activityId === activityId)
  const activities = useActivities(planId).data ?? []
  const taskPanel = usePanelParam('zadanie')
  const editing = panelItem(taskPanel.value, tasks)
  const save = useSaveTask(planId)
  const byId = staffById(staff)
  const [text, setText] = useState('')
  const [staffMemberId, setStaffMemberId] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const error = problem ?? serverFieldErrors(save.error)[0]?.[1] ?? formErrorText(save.error)

  if (!capabilities.canManageTasks && tasks.length === 0) return null

  function add(event: FormEvent) {
    event.preventDefault()
    const values = { text, staffMemberId, activityId: String(activityId) }
    const parsed = taskSchema.safeParse(values)
    setProblem(parsed.success ? null : parsed.error.issues[0].message)
    if (!parsed.success) return
    save.mutate(formToTaskRequest(values), { onSuccess: () => setText('') })
  }

  return (
    <section className="flex flex-col gap-3 border-t border-line pt-5">
      <h3 className="text-headline-md">Zadania kadry</h3>
      <TaskList
        planId={planId}
        tasks={tasks}
        capabilities={capabilities}
        onEdit={(task) => taskPanel.open(String(task.id))}
        meta={(task) => {
          const member = byId.get(task.staffMemberId)
          return (
            member && (
              <span className="flex items-center gap-1.5">
                <span className={cx('size-2 rounded-full', staffDotClass[member.color])} aria-hidden="true" />
                {member.name}
              </span>
            )
          )
        }}
      />
      {capabilities.canManageTasks &&
        (staff.length === 0 ? (
          <p className="text-body-md text-on-surface-muted">Dodaj najpierw osobę w zakładce Kadra, żeby przypisać jej zadanie.</p>
        ) : (
          <form onSubmit={add} noValidate className="flex flex-wrap items-end gap-2">
            <div className="min-w-48 flex-1">
              <Input id="new-task-text" label="Nowe zadanie" placeholder="Co trzeba zrobić?" value={text} maxLength={300} onChange={(event) => setText(event.target.value)} />
            </div>
            <div className="w-44">
              <Select id="new-task-staff" label="Kto" value={staffMemberId} onChange={(event) => setStaffMemberId(event.target.value)}>
                <option value="">Wybierz</option>
                {staff.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </Select>
            </div>
            <Button type="submit" disabled={save.isPending}>
              Dodaj
            </Button>
          </form>
        ))}
      {error && <p className="text-label-sm text-status-changes">{error}</p>}
      {capabilities.canManageTasks && editing.item && (
        <TaskPanel key={editing.item.id} planId={planId} task={editing.item} staff={staff} activities={activities} defaultStaffId="" onClose={taskPanel.close} />
      )}
    </section>
  )
}
