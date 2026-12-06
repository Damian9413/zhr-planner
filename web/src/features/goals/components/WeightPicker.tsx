import { cx } from '../../../shared/ui/cx'

const weights = [1, 2, 3, 4, 5]

// five labelled radios, a slider would hide the exact weight
export function WeightPicker({ name, label, value, disabled, onChange }: { name: string; label: string; value: number; disabled?: boolean; onChange: (weight: number) => void }) {
  return (
    <fieldset className="flex items-center gap-1" disabled={disabled}>
      <legend className="sr-only">{label}</legend>
      {weights.map((weight) => (
        <label
          key={weight}
          className={cx(
            'flex size-8 cursor-pointer items-center justify-center rounded-sm border text-label-lg tabular-nums has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary',
            value === weight ? 'border-primary bg-primary text-on-primary' : 'border-line text-on-surface-muted hover:text-on-surface',
          )}
        >
          <input type="radio" name={name} value={weight} checked={value === weight} onChange={() => onChange(weight)} className="sr-only" />
          {weight}
        </label>
      ))}
    </fieldset>
  )
}
