import type { ChangeEvent } from 'react'
import { buttonClass } from './buttonClass'

type FileButtonProps = {
  label: string
  accept: string
  pending: boolean
  onPick: (file: File) => void
}

// a real file input hidden inside a label, so the keyboard and screen readers still reach it
export function FileButton({ label, accept, pending, onPick }: FileButtonProps) {
  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) onPick(file)
  }

  return (
    <label
      className={buttonClass('secondary', 'cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary')}
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">upload_file</span>
      {pending ? 'Wysyłanie…' : label}
      <input type="file" accept={accept} className="sr-only" disabled={pending} onChange={onChange} />
    </label>
  )
}
