import type { UseFormRegisterReturn } from 'react-hook-form'
import type { StaffColor } from '../../../shared/api/types'
import { staffColorLabel, staffColors } from '../../../shared/format/labels'
import { cx } from '../../../shared/ui/cx'
import { staffDotClass } from '../staffColors'

type ColorPickerProps = {
  value: StaffColor
  error?: string
  field: UseFormRegisterReturn<'color'>
}

// eight labelled radios, the name of the color is read by screen readers
export function ColorPicker({ value, error, field }: ColorPickerProps) {
  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={error ? 'color-error' : undefined}>
      <legend className="mb-1 text-label-lg">Kolor w harmonogramie</legend>
      <div className="flex flex-wrap gap-2">
        {staffColors.map((color) => (
          <label
            key={color}
            title={staffColorLabel[color]}
            className={cx(
              'flex size-9 cursor-pointer items-center justify-center rounded-full border-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary',
              value === color ? 'border-on-surface' : 'border-transparent',
            )}
          >
            <input type="radio" value={color} className="sr-only" {...field} />
            <span className={cx('size-6 rounded-full', staffDotClass[color])} aria-hidden="true" />
            <span className="sr-only">{staffColorLabel[color]}</span>
          </label>
        ))}
      </div>
      <p className="text-label-sm text-on-surface-muted">Zajęcia tej osoby wypełnią się w harmonogramie tym kolorem.</p>
      {error && (
        <span id="color-error" className="text-label-sm text-status-changes">
          {error}
        </span>
      )}
    </fieldset>
  )
}
