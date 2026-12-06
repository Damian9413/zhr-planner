import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import type { PlanCapabilities } from '../../../shared/access/planAccess'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { ActivityResponse, ScheduleBlock, StaffMemberResponse, WorkPlanResponse } from '../../../shared/api/types'
import { formatHours } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { PanelFormFooter, SidePanel } from '../../../shared/ui/SidePanel'
import { AttachmentList } from '../../attachments/AttachmentList'
import { useGoals } from '../../goals/api'
import { ActivityGoals } from '../../goals/components/ActivityGoals'
import { ActivityNotes } from '../../reviews/components/ActivityNotes'
import { cellLabel } from '../../reviews/notes'
import { ActivityTasks } from '../../tasks/ActivityTasks'
import { responsibleName, staffById } from '../../staff/staffLookup'
import { useDeleteActivity, useSaveActivity } from '../api'
import { activityFields, activityToForm, emptyActivity, formToActivityRequest, makeActivitySchema, type ActivityFormValues } from '../schema'
import { ActivityFields } from './ActivityFields'

export type NewActivityCell = { date: string; block: ScheduleBlock }

type ActivityDrawerProps = {
  plan: WorkPlanResponse
  activity?: ActivityResponse
  newAt?: NewActivityCell
  staff: StaffMemberResponse[]
  capabilities: PlanCapabilities
  onClose: () => void
  onCreated: (activityId: number) => void
  onNote: () => void
}

const formId = 'activity-form'

function whenLabel(activity: ActivityResponse) {
  const start = cellLabel(activity.startDate, activity.startBlock)
  const end = cellLabel(activity.endDate, activity.endBlock)
  return [start === end ? start : `${start} do ${end}`, formatHours(activity.startTime, activity.endTime)].filter(Boolean).join(' · ')
}

type Heading = { title: string; subtitle?: string | null }

type EditorProps = Pick<ActivityDrawerProps, 'plan' | 'activity' | 'staff' | 'capabilities' | 'onClose' | 'onCreated'> & Heading & { defaults: ActivityFormValues }

// a new activity and an edit share one form, goals and files need a saved activity
function ActivityEditor({ plan, activity, defaults, staff, capabilities, title, subtitle, onClose, onCreated }: EditorProps) {
  const schema = useMemo(() => makeActivitySchema(plan.startDate, plan.endDate), [plan.startDate, plan.endDate])
  const form = useForm<ActivityFormValues>({ resolver: zodResolver(schema), defaultValues: defaults })
  const save = useSaveActivity(plan.id, activity?.id)
  const remove = useDeleteActivity(plan.id, activity?.id ?? 0)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const goals = useGoals(plan.id).data ?? []

  async function onSubmit(values: ActivityFormValues) {
    try {
      const saved = await save.mutateAsync(formToActivityRequest(values))
      if (activity) onClose()
      else onCreated(saved.id)
    } catch (error) {
      applyFieldErrors(error, form.setError, activityFields)
    }
  }

  const footer = (
    <PanelFormFooter
      formId={formId}
      submitLabel={activity ? 'Zapisz zmiany' : 'Dodaj zajęcia'}
      pending={form.formState.isSubmitting}
      onCancel={onClose}
      start={
        activity && (
          <Button variant="ghost" onClick={() => setConfirmDelete(true)}>
            Usuń zajęcia
          </Button>
        )
      }
    />
  )

  return (
    <SidePanel eyebrow="Karta zajęć" title={title} subtitle={subtitle} footer={footer} onClose={onClose}>
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {formErrorText(save.error) && <p className="text-body-md text-status-changes">{formErrorText(save.error)}</p>}
        <ActivityFields form={form} plan={plan} staff={staff} goals={goals} />
      </form>
      {activity ? (
        <>
          <ActivityGoals planId={plan.id} activityId={activity.id} />
          <AttachmentList planId={plan.id} activityId={activity.id} canEdit />
          <ActivityTasks planId={plan.id} activityId={activity.id} staff={staff} capabilities={capabilities} />
          <ActivityNotes planId={plan.id} activity={activity} capabilities={capabilities} />
        </>
      ) : (
        <p className="border-t border-line pt-5 text-body-md text-on-surface-muted">Cele, załączniki PDF i zadania kadry dodasz zaraz po zapisaniu zajęć.</p>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Usunąć zajęcia?"
        confirmLabel="Usuń zajęcia"
        confirmTwice
        pending={remove.isPending}
        error={formErrorText(remove.error)}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => remove.mutate(undefined, { onSuccess: onClose })}
      >
        <p className="text-body-md text-on-surface-muted">Powiązania z celami i załączniki znikną. Uwagi komendy do tych zajęć zostaną w historii.</p>
      </ConfirmDialog>
    </SidePanel>
  )
}

function Section({ title, text }: { title: string; text: string | null }) {
  if (!text) return null
  return (
    <section>
      <h3 className="text-label-lg">{title}</h3>
      <p className="mt-1 whitespace-pre-line text-body-md text-on-surface-muted">{text}</p>
    </section>
  )
}

type ViewProps = Pick<ActivityDrawerProps, 'plan' | 'staff' | 'capabilities' | 'onNote' | 'onClose'> & Heading & { activity: ActivityResponse }

function ActivityView({ plan, activity, staff, capabilities, title, subtitle, onNote, onClose }: ViewProps) {
  const byId = staffById(staff)
  const goalNames = new Map((useGoals(plan.id).data ?? []).map((goal) => [goal.id, goal.name]))
  const facts = [
    { label: 'Odpowiada', value: responsibleName(activity, byId) ?? 'Nie wpisano' },
    { label: 'Miejsce', value: activity.location ?? 'Nie wpisano' },
    { label: 'Pomocnicy', value: String(activity.helperCount) },
  ]

  const footer = capabilities.canAddNote && (
    <Button onClick={onNote}>
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_comment</span>
      Uwaga do tych zajęć
    </Button>
  )

  return (
    <SidePanel eyebrow="Karta zajęć" title={title} subtitle={subtitle} footer={footer} onClose={onClose}>
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-3">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-label-sm text-on-surface-muted">{fact.label}</dt>
            <dd className="text-body-md text-on-surface">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <Section title="Cel i opis" text={activity.description} />
      <section>
        <h3 className="text-label-lg">Przebieg zajęć</h3>
        {activity.steps.length === 0 ? (
          <p className="mt-1 text-body-md text-on-surface-muted">Drużynowy nie rozpisał jeszcze punktów.</p>
        ) : (
          <ol className="mt-2 rounded-md border border-line">
            {activity.steps.map((step, index) => (
              <li key={step.id} className="grid grid-cols-[2rem_minmax(0,1fr)_auto] gap-3 border-t border-line px-3 py-2.5 first:border-t-0">
                <span className="text-label-lg tabular-nums text-on-surface-muted">{index + 1}.</span>
                <span className="min-w-0">
                  <span className="block text-body-md text-on-surface">{step.text}</span>
                  {step.goals.length > 0 && (
                    <span className="mt-1 block text-label-sm text-on-surface-muted">
                      Cele: {step.goals.map((goal) => `${goalNames.get(goal.goalId) ?? 'cel'} (waga ${goal.weight})`).join(', ')}
                    </span>
                  )}
                </span>
                <span className="text-label-sm text-on-surface-muted">{step.responsibleStaffId === null ? '' : byId.get(step.responsibleStaffId)?.name}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
      <Section title="Potrzebne rzeczy" text={activity.neededItems} />
      <Section title="Bezpieczeństwo" text={activity.safetyNotes} />
      <AttachmentList planId={plan.id} activityId={activity.id} canEdit={false} />
      <ActivityTasks planId={plan.id} activityId={activity.id} staff={staff} capabilities={capabilities} />
      <ActivityNotes planId={plan.id} activity={activity} capabilities={capabilities} />
    </SidePanel>
  )
}

// a new activity and an edit for the leader, a read only card for everyone else
export function ActivityDrawer({ plan, activity, newAt, staff, capabilities, onClose, onCreated, onNote }: ActivityDrawerProps) {
  const title = activity ? activity.name : 'Nowe zajęcia'
  const subtitle = activity ? whenLabel(activity) : newAt && cellLabel(newAt.date, newAt.block)

  if (capabilities.canEdit) {
    const defaults = activity ? activityToForm(activity) : emptyActivity(newAt?.date ?? plan.startDate, newAt?.block ?? 'First')
    return (
      <ActivityEditor
        plan={plan}
        activity={activity}
        defaults={defaults}
        staff={staff}
        capabilities={capabilities}
        title={title}
        subtitle={subtitle}
        onClose={onClose}
        onCreated={onCreated}
      />
    )
  }
  if (!activity) return null
  return (
    <ActivityView
      plan={plan}
      activity={activity}
      staff={staff}
      capabilities={capabilities}
      title={title}
      subtitle={subtitle}
      onNote={onNote}
      onClose={onClose}
    />
  )
}
