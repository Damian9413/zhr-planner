import type { ComponentProps, ReactNode } from 'react'
import { cx } from './cx'

const box =
  'rounded-md border bg-surface-card text-body-md text-on-surface focus-within:border-primary focus-within:ring-1 focus-within:ring-primary has-disabled:opacity-60'
const control = 'min-w-0 flex-1 bg-transparent px-3.5 py-2.5 outline-none placeholder:text-on-surface-muted disabled:cursor-not-allowed'

type FieldProps = {
  id: string
  label: string
  error?: string
  hideLabel?: boolean
  hint?: ReactNode
}

// label on top and the error tied to the field for screen readers
function FieldShell({ id, label, error, hideLabel, hint, children }: FieldProps & { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'text-label-lg text-on-surface'}>
        {label}
      </label>
      {children}
      {hint && !error && <span className="text-label-sm text-on-surface-muted">{hint}</span>}
      {error && (
        <span id={`${id}-error`} className="text-label-sm text-status-changes">
          {error}
        </span>
      )}
    </div>
  )
}

function errorProps(id: string, error?: string) {
  return { 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${id}-error` : undefined }
}

type InputProps = FieldProps & ComponentProps<'input'> & { end?: ReactNode }

export function Input({ id, label, error, hideLabel, hint, end, className, ...props }: InputProps) {
  return (
    <FieldShell id={id} label={label} error={error} hideLabel={hideLabel} hint={hint}>
      <div className={cx('flex items-center', box, error ? 'border-status-changes' : 'border-line', className)}>
        <input id={id} {...errorProps(id, error)} className={control} {...props} />
        {end}
      </div>
    </FieldShell>
  )
}

type TextareaProps = FieldProps & ComponentProps<'textarea'>

export function Textarea({ id, label, error, hideLabel, hint, className, ...props }: TextareaProps) {
  return (
    <FieldShell id={id} label={label} error={error} hideLabel={hideLabel} hint={hint}>
      <div className={cx('flex', box, error ? 'border-status-changes' : 'border-line', className)}>
        <textarea id={id} {...errorProps(id, error)} className={cx(control, 'min-h-24 resize-y')} {...props} />
      </div>
    </FieldShell>
  )
}

type SelectProps = FieldProps & ComponentProps<'select'>

export function Select({ id, label, error, hideLabel, hint, className, children, ...props }: SelectProps) {
  return (
    <FieldShell id={id} label={label} error={error} hideLabel={hideLabel} hint={hint}>
      <div className={cx('flex', box, error ? 'border-status-changes' : 'border-line', className)}>
        <select id={id} {...errorProps(id, error)} className={cx(control, 'pr-2')} {...props}>
          {children}
        </select>
      </div>
    </FieldShell>
  )
}
