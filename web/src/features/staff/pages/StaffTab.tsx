import { useState } from 'react'
import { Link } from 'react-router'
import { formErrorText } from '../../../shared/api/formErrors'
import type { StaffMemberResponse } from '../../../shared/api/types'
import { staffColorLabel, staffRoleLabel, staffRoles } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { buttonClass } from '../../../shared/ui/buttonClass'
import { Card } from '../../../shared/ui/Card'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { cx } from '../../../shared/ui/cx'
import { panelItem, usePanelParam } from '../../../shared/ui/usePanelParam'
import { cellLabel } from '../../reviews/notes'
import { useTasks } from '../../tasks/api'
import { TaskList } from '../../tasks/TaskList'
import { TaskPanel } from '../../tasks/TaskPanel'
import { useActivities } from '../../workplans/api'
import { usePlanContext } from '../../workplans/planContext'
import { useDeleteStaff, useStaff } from '../api'
import { StaffPanel } from '../components/StaffPanel'
import { staffDotClass } from '../staffColors'
import { nextFreeColor } from '../staffLookup'

export function StaffTab() {
  const { plan, capabilities } = usePlanContext()
  const staff = useStaff(plan.id)
  const remove = useDeleteStaff(plan.id)
  const [toDelete, setToDelete] = useState<StaffMemberResponse | null>(null)
  const list = staff.data ?? []
  const panel = usePanelParam('kadra')
  const editing = panelItem(panel.value, list)
  const activities = useActivities(plan.id).data ?? []
  const activityById = new Map(activities.map((activity) => [activity.id, activity]))
  const tasks = useTasks(plan.id).data ?? []
  const taskPanel = usePanelParam('zadanie', ['osoba'])
  const editingTask = panelItem(taskPanel.value, tasks, 'nowe')

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <p className="text-body-md text-on-surface-muted">Kadra to dorośli prowadzący zajęcia. Zadania osoby widać też w karcie zajęć, do których są przypięte.</p>
        {capabilities.canEdit && (
          <Link to="?kadra=nowy" className={buttonClass('primary')}>
            <span className="material-symbols-outlined" aria-hidden="true">add</span>
            Dodaj osobę
          </Link>
        )}
      </div>

      {staff.isPending && <p className="text-body-md text-on-surface-muted">Ładowanie kadry…</p>}
      {staff.isSuccess && list.length === 0 && <Card className="p-6 text-body-md text-on-surface-muted">Ten plan nie ma jeszcze kadry.</Card>}

      {list.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {staffRoles.map((role) => {
            const members = list.filter((member) => member.role === role)
            return (
              <Card key={role} className="flex flex-col">
                <h2 className="flex items-baseline justify-between border-b border-line px-4 py-3 text-label-lg">
                  {staffRoleLabel[role]}
                  <span className="text-label-sm text-on-surface-muted tabular-nums">{members.length}</span>
                </h2>
                {members.length === 0 ? (
                  <p className="px-4 py-3 text-label-sm text-on-surface-muted">Nikt.</p>
                ) : (
                  <ul>
                    {members.map((member) => (
                      <li key={member.id} className="flex flex-col gap-1.5 border-t border-line px-4 py-2.5 first:border-t-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-body-md text-on-surface">
                            <span className={cx('size-3 shrink-0 rounded-full', staffDotClass[member.color])} title={staffColorLabel[member.color]} aria-hidden="true" />
                            {member.name}
                          </span>
                          {capabilities.canEdit && (
                            <span className="flex shrink-0 gap-0.5">
                              <Link to={`?kadra=${member.id}`} aria-label={`Edytuj: ${member.name}`} className={buttonClass('ghost')}>
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>
                              </Link>
                              <Button variant="ghost" aria-label={`Usuń: ${member.name}`} onClick={() => setToDelete(member)}>
                                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                              </Button>
                            </span>
                          )}
                        </div>
                        <TaskList
                          planId={plan.id}
                          tasks={tasks.filter((task) => task.staffMemberId === member.id)}
                          capabilities={capabilities}
                          onEdit={(task) => taskPanel.open(String(task.id))}
                          meta={(task) => {
                            const activity = task.activityId === null ? undefined : activityById.get(task.activityId)
                            return (
                              activity && (
                                <Link to={`/plany/${plan.id}/harmonogram?zajecia=${activity.id}`} className="underline-offset-4 hover:text-on-surface hover:underline">
                                  {activity.name} · {cellLabel(activity.startDate, activity.startBlock)}
                                </Link>
                              )
                            )
                          }}
                        />
                        {capabilities.canManageTasks && (
                          <Link to={`?zadanie=nowe&osoba=${member.id}`} className="self-start text-label-sm text-primary underline-offset-4 hover:underline">
                            + Dodaj zadanie
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            )
          })}
        </div>
      )}

      {capabilities.canEdit && editing.isOpen && <StaffPanel key={panel.value} planId={plan.id} member={editing.item} freeColor={nextFreeColor(list)} onClose={panel.close} />}

      {capabilities.canManageTasks && editingTask.isOpen && (
        <TaskPanel
          key={taskPanel.value}
          planId={plan.id}
          task={editingTask.item}
          staff={list}
          activities={activities}
          defaultStaffId={taskPanel.params.get('osoba') ?? ''}
          onClose={taskPanel.close}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Usunąć osobę z kadry?"
        confirmLabel="Usuń osobę"
        confirmTwice
        pending={remove.isPending}
        error={formErrorText(remove.error)}
        onCancel={() => {
          setToDelete(null)
          remove.reset()
        }}
        onConfirm={() => toDelete && remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })}
      >
        <p className="text-body-md text-on-surface-muted">
          „{toDelete?.name}” zniknie z kadry razem ze swoimi zadaniami. Zajęcia i punkty opisu zostaną, tylko bez tej osoby.
        </p>
      </ConfirmDialog>
    </>
  )
}
