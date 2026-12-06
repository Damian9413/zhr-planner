import { useRef, useState, type ReactNode } from 'react'
import { Button } from './Button'
import { useModalFocus } from './useModalFocus'

type ConfirmDialogProps = {
  open: boolean
  title: string
  children?: ReactNode
  confirmLabel: string
  pending?: boolean
  error?: string
  confirmTwice?: boolean
  onConfirm: () => void
  onCancel: () => void
}

// a short confirm only, every form lives in the side panel
export function ConfirmDialog(props: ConfirmDialogProps) {
  if (!props.open) return null
  return <ConfirmDialogBox {...props} />
}

// a fresh box on every open, so a delete always starts again from the first question
function ConfirmDialogBox({ title, children, confirmLabel, pending, error, confirmTwice, onConfirm, onCancel }: ConfirmDialogProps) {
  const { panel, onKeyDown } = useModalFocus(true, onCancel)
  const cancelButton = useRef<HTMLButtonElement>(null)
  const [secondStep, setSecondStep] = useState(false)

  // a delete asks twice, the focus goes to cancel so a double enter does not delete
  function confirm() {
    if (confirmTwice && !secondStep) {
      setSecondStep(true)
      cancelButton.current?.focus()
      return
    }
    onConfirm()
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-surface/70 p-4 backdrop-blur-[2px]" onKeyDown={onKeyDown}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="flex w-full max-w-md flex-col gap-4 rounded-lg border border-line bg-surface-card p-5 shadow-[0_12px_32px_rgb(0_0_0/0.35)]"
      >
        <h2 id="confirm-title" className="font-display text-headline-md">
          {secondStep ? 'Na pewno?' : title}
        </h2>
        {children}
        {secondStep && (
          <p role="alert" className="text-body-md text-status-changes">
            To drugie potwierdzenie. Usuniętych danych nie da się przywrócić.
          </p>
        )}
        {error && <p className="text-body-md text-status-changes">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button ref={cancelButton} variant="secondary" onClick={onCancel}>
            Anuluj
          </Button>
          <Button onClick={confirm} disabled={pending}>
            {pending ? 'Chwila…' : secondStep ? 'Tak, usuń na zawsze' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
