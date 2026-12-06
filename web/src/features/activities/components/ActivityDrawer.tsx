import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo, useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import type { PlanCapabilities } from '../../../shared/access/planAccess'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { ActivityResponse, ScheduleBlock, StaffMemberResponse, WorkPlanResponse } from '../../../shared/api/types'
import { formatHours } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { useModalFocus } from '../../../shared/ui/useModalFocus'
import { AttachmentList } from '../../attachments/AttachmentList'
import { ActivityGoals } from '../../goals/components/ActivityGoals'
import { cellLabel } from '../../reviews/notes'
import { responsibleName, staffNames } from '../../staff/staffNames'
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

function Body({ children }: { children: ReactNode }) {
  return <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5">{children}</div>
}

function Footer({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-6 py-4">{children}</div>
}

type EditorProps = Pick<ActivityDrawerProps, 'plan' | 'activity' | 'staff' | 'onClose' | 'onCreated'> & { defaults: ActivityFormValues }

// a new activity and an edit share one form, goals and files need a saved activity
function ActivityEditor({ plan, activity, defaults, staff, onClose, onCreated }: EditorProps) {
  const schema = useMemo(() => makeActivitySchema(plan.startDate, plan.endDate), [plan.startDate, plan.endDate])
  const form = useForm<ActivityFormValues>({ resolver: zodResolver(schema), defaultValues: defaults })
  const save = useSaveActivity(plan.id, activity?.id)
  const remove = useDeleteActivity(plan.id, activity?.id ?? 0)
  const [confirmDelete, setConfirmDelete] = useState(false)

  async function onSubmit(values: ActivityFormValues) {
    try {
      const saved = await save.mutateAsync(formToActivityRequest(values))
      if (activity) onClose()
      else onCreated(saved.id)
    } catch (error) {
      applyFieldErrors(error, form.setError, activityFields)
    }
  }

  return (
    <>
      <Body>
        <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
          {formErrorText(save.error) && <p className="text-body-md text-status-changes">{formErrorText(save.error)}</p>}
          <ActivityFields form={form} plan={plan} staff={staff} />
        </form>
        {activity ? (
          <>
            <ActivityGoals planId={plan.id} activityId={activity.id} />
            <AttachmentList planId={plan.id} activityId={activity.id} canEdit />
          </>
        ) : (
          <p className="border-t border-line pt-5 text-body-md text-on-surface-muted">Cele i załączniki PDF dodasz zaraz po zapisaniu zajęć.</p>
        )}
      </Body>
      <Footer>
        {activity && (
          <Button variant="ghost" className="mr-auto" onClick={() => setConfirmDelete(true)}>
            Usuń zajęcia
          </Button>
        )}
        <Button variant="secondary" onClick={onClose}>
          Anuluj
        </Button>
        <Button type="submit" form={formId} disabled={form.formState.isSubmitting}>
          {activity ? 'Zapisz zmiany' : 'Dodaj zajęcia'}
        </Button>
      </Footer>

      <ConfirmDialog
        open={confirmDelete}
        title="Usunąć zajęcia?"
        confirmLabel="Usuń zajęcia"
        pending={remove.isPending}
        error={formErrorText(remove.error)}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => remove.mutate(undefined, { onSuccess: onClose })}
      >
        <p className="text-body-md text-on-surface-muted">Powiązania z celami i załączniki znikną. Uwagi komendy do tych zajęć zostaną w historii.</p>
      </ConfirmDialog>
    </>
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

type ViewProps = Pick<ActivityDrawerProps, 'plan' | 'staff' | 'onNote'> & { activity: ActivityResponse; canAddNote: boolean }

function ActivityView({ plan, activity, staff, canAddNote, onNote }: ViewProps) {
  const names = staffNames(staff)
  const facts = [
    { label: 'Odpowiada', value: responsibleName(activity, names) ?? 'Nie wpisano' },
    { label: 'Miejsce', value: activity.location ?? 'Nie wpisano' },
    { label: 'Pomocnicy', value: String(activity.helperCount) },
  ]

  return (
    <>
      <Body>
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
                  <span className="text-body-md text-on-surface">{step.text}</span>
                  <span className="text-label-sm text-on-surface-muted">{step.responsibleStaffId === null ? '' : names.get(step.responsibleStaffId)}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
        <Section title="Potrzebne rzeczy" text={activity.neededItems} />
        <Section title="Bezpieczeństwo" text={activity.safetyNotes} />
        <AttachmentList planId={plan.id} activityId={activity.id} canEdit={false} />
      </Body>
      {canAddNote && (
        <Footer>
          <Button onClick={onNote}>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_comment</span>
            Uwaga do tych zajęć
          </Button>
        </Footer>
      )}
    </>
  )
}

// the activity panel slides in from the right over half of the page
export function ActivityDrawer({ plan, activity, newAt, staff, capabilities, onClose, onCreated, onNote }: ActivityDrawerProps) {
  const { panel, onKeyDown } = useModalFocus(true, onClose)
  const defaults = activity ? activityToForm(activity) : emptyActivity(newAt?.date ?? plan.startDate, newAt?.block ?? 'First')
  const subtitle = activity ? whenLabel(activity) : newAt && cellLabel(newAt.date, newAt.block)

  let content
  if (capabilities.canEdit) {
    content = <ActivityEditor plan={plan} activity={activity} defaults={defaults} staff={staff} onClose={onClose} onCreated={onCreated} />
  } else if (activity) {
    content = <ActivityView plan={plan} activity={activity} staff={staff} canAddNote={capabilities.canAddNote} onNote={onNote} />
  }

  return (
    <div className="fixed inset-0 z-30" onKeyDown={onKeyDown}>
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 animate-fade-in bg-surface/60 motion-reduce:animate-none" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-panel-title"
        className="absolute inset-y-0 right-0 flex w-full animate-drawer-in flex-col border-l border-line bg-surface-card shadow-[-12px_0_32px_rgb(0_0_0/0.25)] motion-reduce:animate-none md:w-1/2 md:min-w-[34rem]"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
          <div className="min-w-0">
            <p className="text-label-sm text-on-surface-muted">Karta zajęć</p>
            <h2 id="activity-panel-title" className="font-display text-headline-lg">
              {activity ? activity.name : 'Nowe zajęcia'}
            </h2>
            {subtitle && <p className="mt-0.5 text-body-md tabular-nums text-on-surface-muted">{subtitle}</p>}
          </div>
          <Button variant="icon" aria-label="Zamknij kartę" onClick={onClose}>
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
          </Button>
        </header>
        {content}
      </div>
    </div>
  )
}
