import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { PlanCapabilities } from '../../shared/access/planAccess'
import { formErrorText } from '../../shared/api/formErrors'
import type { StaffTaskResponse } from '../../shared/api/types'
import { Button } from '../../shared/ui/Button'
import { buttonClass } from '../../shared/ui/buttonClass'
import { ConfirmDialog } from '../../shared/ui/ConfirmDialog'
import { cx } from '../../shared/ui/cx'
import { useDeleteTask, useToggleTask } from './api'

type TaskListProps = {
  planId: number
  tasks: StaffTaskResponse[]
  capabilities: PlanCapabilities
  meta: (task: StaffTaskResponse) => ReactNode
}

// the same list in the staff tab and in the activity panel, only the extra line differs
export function TaskList({ planId, tasks, capabilities, meta }: TaskListProps) {
  const toggle = useToggleTask(planId)
  const remove = useDeleteTask(planId)
  const [toDelete, setToDelete] = useState<StaffTaskResponse | null>(null)
  const error = formErrorText(toggle.error)

  if (tasks.length === 0) return null

  return (
    <>
      {error && <p className="text-label-sm text-status-changes">{error}</p>}
      <ul className="flex flex-col gap-1">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-start gap-2.5 rounded-sm px-1 py-1">
            <input
              id={`task-${task.id}`}
              type="checkbox"
              checked={task.isDone}
              disabled={!capabilities.canChangeTask}
              onChange={(event) => toggle.mutate({ taskId: task.id, isDone: event.target.checked })}
              className="mt-0.5 size-4 shrink-0 accent-primary"
            />
            <div className="min-w-0 flex-1">
              <label htmlFor={`task-${task.id}`} className={cx('block text-body-md', task.isDone ? 'text-on-surface-muted line-through' : 'text-on-surface')}>
                {task.text}
              </label>
              <div className="text-label-sm text-on-surface-muted">{meta(task)}</div>
            </div>
            {capabilities.canChangeTask && (
              <Link to={`/plany/${planId}/kadra?zadanie=${task.id}`} aria-label={`Edytuj zadanie: ${task.text}`} className={buttonClass('ghost')}>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">edit</span>
              </Link>
            )}
            {capabilities.canAddTask && (
              <Button variant="ghost" aria-label={`Usuń zadanie: ${task.text}`} onClick={() => setToDelete(task)}>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>
              </Button>
            )}
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={toDelete !== null}
        title="Usunąć zadanie?"
        confirmLabel="Usuń zadanie"
        confirmTwice
        pending={remove.isPending}
        error={formErrorText(remove.error)}
        onCancel={() => {
          setToDelete(null)
          remove.reset()
        }}
        onConfirm={() => toDelete && remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })}
      >
        <p className="text-body-md text-on-surface-muted">„{toDelete?.text}” zniknie z kadry i z zajęć.</p>
      </ConfirmDialog>
    </>
  )
}
