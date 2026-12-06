import type { ReactNode } from 'react'
import { Button } from './Button'
import { useModalFocus } from './useModalFocus'

type ConfirmDialogProps = {
  open: boolean
  title: string
  children?: ReactNode
  confirmLabel: string
  pending?: boolean
  error?: string
  onConfirm: () => void
  onCancel: () => void
}

// a short confirm only, real forms are full pages
export function ConfirmDialog({ open, title, children, confirmLabel, pending, error, onConfirm, onCancel }: ConfirmDialogProps) {
  const { panel, onKeyDown } = useModalFocus(open, onCancel)

  if (!open) return null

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
          {title}
        </h2>
        {children}
        {error && <p className="text-body-md text-status-changes">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel}>
            Anuluj
          </Button>
          <Button onClick={onConfirm} disabled={pending}>
            {pending ? 'Chwila…' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
