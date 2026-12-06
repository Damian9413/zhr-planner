import { useId, type ReactNode } from 'react'
import { Button } from './Button'
import { useModalFocus } from './useModalFocus'

type SidePanelProps = {
  eyebrow: string
  title: string
  subtitle?: string | null
  footer?: ReactNode
  onClose: () => void
  children: ReactNode
}

// every create and edit form slides in from the right over half of the page
export function SidePanel({ eyebrow, title, subtitle, footer, onClose, children }: SidePanelProps) {
  const { panel, onKeyDown } = useModalFocus(true, onClose)
  const titleId = useId()

  return (
    <div className="fixed inset-0 z-30" onKeyDown={onKeyDown}>
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 animate-fade-in bg-surface/60 motion-reduce:animate-none" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="absolute inset-y-0 right-0 flex w-full animate-drawer-in flex-col border-l border-line bg-surface-card shadow-[-12px_0_32px_rgb(0_0_0/0.25)] motion-reduce:animate-none md:w-1/2 md:min-w-[34rem]"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
          <div className="min-w-0">
            <p className="text-label-sm text-on-surface-muted">{eyebrow}</p>
            <h2 id={titleId} className="font-display text-headline-lg">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-body-md tabular-nums text-on-surface-muted">{subtitle}</p>}
          </div>
          <Button variant="icon" aria-label="Zamknij panel" onClick={onClose}>
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
          </Button>
        </header>
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>
  )
}

type PanelFormFooterProps = {
  formId: string
  submitLabel: string
  pending: boolean
  onCancel: () => void
  start?: ReactNode
}

// the submit button sits outside the form, so it points at it by id
export function PanelFormFooter({ formId, submitLabel, pending, onCancel, start }: PanelFormFooterProps) {
  return (
    <>
      {start && <div className="mr-auto">{start}</div>}
      <Button variant="secondary" onClick={onCancel}>
        Anuluj
      </Button>
      <Button type="submit" form={formId} disabled={pending}>
        {pending ? 'Zapisywanie…' : submitLabel}
      </Button>
    </>
  )
}
