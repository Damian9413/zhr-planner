import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { Button } from './Button'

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

const focusable = 'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), a[href]'

// a short confirm only, real forms are full pages
export function ConfirmDialog({ open, title, children, confirmLabel, pending, error, onConfirm, onCancel }: ConfirmDialogProps) {
  const panel = useRef<HTMLDivElement>(null)

  // move focus in on open and give it back on close
  useEffect(() => {
    if (!open) return
    const before = document.activeElement
    panel.current?.querySelector<HTMLElement>(focusable)?.focus()
    return () => {
      if (before instanceof HTMLElement) before.focus()
    }
  }, [open])

  if (!open) return null

  // esc closes and tab stays inside the dialog
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onCancel()
      return
    }
    if (event.key !== 'Tab' || !panel.current) return
    const items = [...panel.current.querySelectorAll<HTMLElement>(focusable)]
    if (items.length === 0) return
    const first = items[0]
    const last = items[items.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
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
