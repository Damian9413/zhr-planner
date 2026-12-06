import { useFieldArray, type UseFormReturn } from 'react-hook-form'
import type { GoalResponse, StaffMemberResponse } from '../../../shared/api/types'
import { staffRoleLabel } from '../../../shared/format/labels'
import { Button } from '../../../shared/ui/Button'
import { cx } from '../../../shared/ui/cx'
import { Input, Select } from '../../../shared/ui/Input'
import type { ActivityFormValues } from '../schema'
import { StepGoalsField } from './StepGoalsField'

type CardFieldsProps = {
  form: UseFormReturn<ActivityFormValues>
  staff: StaffMemberResponse[]
}

function StaffOptions({ staff, empty, withRole }: { staff: StaffMemberResponse[]; empty: string; withRole?: boolean }) {
  return (
    <>
      <option value="">{empty}</option>
      {staff.map((member) => (
        <option key={member.id} value={member.id}>
          {withRole ? `${member.name} (${staffRoleLabel[member.role]})` : member.name}
        </option>
      ))}
    </>
  )
}

// one person for the whole activity, from the staff or typed by hand
export function ResponsibleFields({ form, staff }: CardFieldsProps) {
  const errors = form.formState.errors
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Select id="responsibleStaffId" label="Odpowiada (z kadry)" error={errors.responsibleStaffId?.message} {...form.register('responsibleStaffId')}>
        <StaffOptions staff={staff} empty={staff.length === 0 ? 'Brak kadry w planie' : 'Nikt z kadry'} withRole />
      </Select>
      <Input
        id="responsiblePerson"
        label="Albo osoba spoza kadry"
        hint="Wystarczy jedno z dwóch pól."
        error={errors.responsiblePerson?.message}
        {...form.register('responsiblePerson')}
      />
    </div>
  )
}

const iconButton =
  'flex size-8 items-center justify-center rounded-sm text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

// the points of the activity as a small table, each with its own person and goals
export function StepsEditor({ form, staff, goals }: CardFieldsProps & { goals: GoalResponse[] }) {
  const steps = useFieldArray({ control: form.control, name: 'steps' })
  const errors = form.formState.errors.steps

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-label-lg">Przebieg zajęć</legend>
      {steps.fields.length === 0 && <p className="text-body-md text-on-surface-muted">Rozpisz zajęcia na punkty: co się dzieje, kto to prowadzi i jaki cel realizuje.</p>}

      {steps.fields.length > 0 && (
        <ol className="flex flex-col rounded-md border border-line">
          <li aria-hidden="true" className="hidden grid-cols-[2rem_minmax(0,1fr)_12rem_6.5rem] gap-3 border-b border-line bg-surface-subtle px-3 py-2 text-label-sm text-on-surface-muted md:grid">
            <span>#</span>
            <span>Punkt</span>
            <span>Prowadzi</span>
            <span />
          </li>
          {steps.fields.map((field, index) => (
            <li
              key={field.id}
              className={cx(
                'grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-3 px-3 py-2.5 md:grid-cols-[2rem_minmax(0,1fr)_12rem_6.5rem]',
                index > 0 && 'border-t border-line',
              )}
            >
              <span className="pt-2.5 text-label-lg tabular-nums text-on-surface-muted">{index + 1}.</span>
              <Input id={`steps-${index}-text`} label={`Punkt ${index + 1}`} hideLabel error={errors?.[index]?.text?.message} {...form.register(`steps.${index}.text`)} />
              <div className="col-start-2 md:col-start-auto">
                <Select id={`steps-${index}-staff`} label={`Prowadzi punkt ${index + 1}`} hideLabel {...form.register(`steps.${index}.responsibleStaffId`)}>
                  <StaffOptions staff={staff} empty="Bez osoby" />
                </Select>
              </div>
              <div className="col-start-2 flex gap-0.5 md:col-start-auto md:pt-1">
                <button
                  type="button"
                  className={iconButton}
                  aria-label={`Przesuń punkt ${index + 1} w górę`}
                  disabled={index === 0}
                  onClick={() => steps.move(index, index - 1)}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_upward</span>
                </button>
                <button
                  type="button"
                  className={iconButton}
                  aria-label={`Przesuń punkt ${index + 1} w dół`}
                  disabled={index === steps.fields.length - 1}
                  onClick={() => steps.move(index, index + 1)}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_downward</span>
                </button>
                <button type="button" className={iconButton} aria-label={`Usuń punkt ${index + 1}`} onClick={() => steps.remove(index)}>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
                </button>
              </div>
              <div className="col-[2/-1]">
                <StepGoalsField form={form} index={index} goals={goals} />
              </div>
            </li>
          ))}
        </ol>
      )}

      {errors?.message && <p className="text-label-sm text-status-changes">{errors.message}</p>}
      <div>
        <Button variant="secondary" disabled={steps.fields.length >= 50} onClick={() => steps.append({ text: '', responsibleStaffId: '', goals: [] })}>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
          Dodaj punkt
        </Button>
      </div>
    </fieldset>
  )
}
