import { useState, type ReactNode } from 'react'
import type { PlanCapabilities } from '../../../shared/access/planAccess'
import { formErrorText } from '../../../shared/api/formErrors'
import { notesCountLabel } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { Textarea } from '../../../shared/ui/Input'
import { useChangeStatus, type StatusAction } from '../api'

const texts: Record<StatusAction, { button: string; title: string; body: string }> = {
  submit: {
    button: 'Wyślij do weryfikacji',
    title: 'Wysłać plan do komendy?',
    body: 'Po wysłaniu plan jest zablokowany do edycji, dopóki komenda go nie odeśle albo nie zatwierdzi.',
  },
  'request-changes': {
    button: 'Poproś o poprawki',
    title: 'Odesłać plan do poprawy?',
    body: 'Otwarte uwagi trafią do nowej rundy, a drużynowy znowu może edytować plan.',
  },
  approve: {
    button: 'Zatwierdź',
    title: 'Zatwierdzić plan?',
    body: 'Zatwierdzonego planu nie da się już edytować.',
  },
}

// only a warning, the api allows sending with uncovered goals and open notes
function SubmitWarning({ children }: { children: ReactNode }) {
  return <p className="rounded-md border border-status-changes/40 bg-status-changes/10 px-3 py-2 text-body-md text-on-surface">{children}</p>
}

// buttons come only from planCapabilities, the backend still checks the move
type StatusActionsProps = {
  planId: number
  capabilities: PlanCapabilities
  uncoveredGoals: number
  openNotes: number
  unansweredNotes: number
}

export function StatusActions({ planId, capabilities, uncoveredGoals, openNotes, unansweredNotes }: StatusActionsProps) {
  const change = useChangeStatus(planId)
  const [action, setAction] = useState<StatusAction | null>(null)
  const [comment, setComment] = useState('')

  const allowed: Record<StatusAction, boolean> = {
    submit: capabilities.canSubmit,
    'request-changes': capabilities.canRequestChanges,
    approve: capabilities.canApprove,
  }
  const actions: StatusAction[] = ['submit', 'request-changes', 'approve']
  const available = actions.filter((item) => allowed[item])
  if (available.length === 0) return null

  function close() {
    setAction(null)
    setComment('')
    change.reset()
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {available.map((item) => (
          <Button key={item} variant={item === 'request-changes' ? 'secondary' : 'primary'} onClick={() => setAction(item)}>
            {texts[item].button}
          </Button>
        ))}
      </div>
      <ConfirmDialog
        open={action !== null}
        title={action ? texts[action].title : ''}
        confirmLabel={action ? texts[action].button : ''}
        pending={change.isPending}
        error={formErrorText(change.error)}
        onCancel={close}
        onConfirm={() => action && change.mutate({ action, reviewComment: comment }, { onSuccess: close })}
      >
        {action && <p className="text-body-md text-on-surface-muted">{texts[action].body}</p>}
        {action === 'submit' && uncoveredGoals > 0 && (
          <SubmitWarning>Niepokryte cele: {uncoveredGoals}. Możesz wysłać plan, ale komenda to zobaczy w raporcie pokrycia.</SubmitWarning>
        )}
        {action === 'submit' && openNotes > 0 && (
          <SubmitWarning>
            Niezamknięte uwagi komendy: {notesCountLabel(openNotes)}
            {unansweredNotes > 0 && `, w tym bez odpowiedzi: ${unansweredNotes}`}. Możesz wysłać plan, ale komenda zobaczy je jako otwarte.
          </SubmitWarning>
        )}
        {action === 'request-changes' && (
          <Textarea
            id="review-comment"
            label="Komentarz do rundy (opcjonalnie)"
            value={comment}
            maxLength={1000}
            hint={`${comment.length}/1000`}
            onChange={(event) => setComment(event.target.value)}
          />
        )}
      </ConfirmDialog>
    </>
  )
}
