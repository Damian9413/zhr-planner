import { cx } from './cx'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon'

const base =
  'inline-flex items-center justify-center gap-2 rounded-md text-label-lg transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary px-4 py-2 text-on-primary hover:opacity-95',
  secondary: 'border border-line bg-surface-card px-3 py-1.5 text-label-sm text-on-surface hover:border-on-surface-muted',
  ghost: 'px-2 py-1 text-label-sm text-on-surface-muted hover:text-on-surface',
  icon: 'size-9 border border-line text-on-surface hover:bg-surface-card',
}

// the same look for links that act like buttons
export function buttonClass(variant: ButtonVariant = 'primary', className?: string) {
  return cx(base, variants[variant], className)
}
