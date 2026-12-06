import { cx } from './cx'

type ChipProps = {
  label: string
  count?: number
  active: boolean
  onClick: () => void
}

// a toggle in a filter bar, aria-pressed tells which one is on
export function Chip({ label, count, active, onClick }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cx(
        'inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-label-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        active ? 'border-line bg-surface text-on-surface' : 'border-transparent text-on-surface-muted hover:text-on-surface',
      )}
    >
      {label}
      {count !== undefined && <span className="font-mono text-mono-md tabular-nums">{count}</span>}
    </button>
  )
}
