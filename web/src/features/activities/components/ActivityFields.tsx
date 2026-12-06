import { useState } from 'react'
import { useWatch, type UseFormReturn } from 'react-hook-form'
import type { GoalResponse, StaffMemberResponse, WorkPlanResponse } from '../../../shared/api/types'
import { formatHours, scheduleBlockLabel } from '../../../shared/format/labels'
import { Input, Select, Textarea } from '../../../shared/ui/Input'
import { cellLabel } from '../../reviews/notes'
import { scheduleBlocks } from '../../workplans/schedule'
import type { ActivityFormValues } from '../schema'
import { ResponsibleFields, StepsEditor } from './CardFields'

function BlockOptions() {
  return scheduleBlocks.map((block) => (
    <option key={block} value={block}>
      {scheduleBlockLabel[block]}
    </option>
  ))
}

const detailFields: (keyof ActivityFormValues)[] = [
  'startDate',
  'startBlock',
  'endDate',
  'endBlock',
  'startTime',
  'endTime',
  'helperCount',
  'location',
  'neededItems',
  'safetyNotes',
]

type ActivityFieldsProps = {
  form: UseFormReturn<ActivityFormValues>
  plan: WorkPlanResponse
  staff: StaffMemberResponse[]
  goals: GoalResponse[]
}

// one line about the time and the place, so the folded part still says when it is
function useDetailsSummary(form: UseFormReturn<ActivityFormValues>) {
  const [startDate, startBlock, endDate, endBlock, startTime, endTime, location] = useWatch({
    control: form.control,
    name: ['startDate', 'startBlock', 'endDate', 'endBlock', 'startTime', 'endTime', 'location'],
  })
  if (!startDate || !endDate) return 'Termin nie jest jeszcze wybrany'
  const start = cellLabel(startDate, startBlock)
  const end = cellLabel(endDate, endBlock)
  const when = start === end ? start : `${start} do ${end}`
  return [when, formatHours(startTime || null, endTime || null), location.trim()].filter(Boolean).join(' · ')
}

// what matters most for the schedule comes first, the time and the preparation are folded below
export function ActivityFields({ form, plan, staff, goals }: ActivityFieldsProps) {
  const errors = form.formState.errors
  const dayLimits = { min: plan.startDate, max: plan.endDate }
  const [open, setOpen] = useState(false)
  const detailError = detailFields.some((field) => errors[field])
  const summary = useDetailsSummary(form)

  return (
    <>
      <Input id="name" label="Nazwa zajęć" error={errors.name?.message} {...form.register('name')} />
      <Textarea id="description" label="Cel i opis (opcjonalnie)" error={errors.description?.message} {...form.register('description')} />
      <ResponsibleFields form={form} staff={staff} />
      <StepsEditor form={form} staff={staff} goals={goals} />

      <details open={open || detailError} onToggle={(event) => setOpen(event.currentTarget.open)} className="group rounded-md border border-line">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <span className="min-w-0">
            <span className="block text-label-lg text-on-surface">Termin, miejsce i przygotowanie</span>
            <span className="block truncate text-label-sm tabular-nums text-on-surface-muted">{summary}</span>
          </span>
          <span className="material-symbols-outlined text-[20px] text-on-surface-muted transition-transform group-open:rotate-180" aria-hidden="true">
            expand_more
          </span>
        </summary>
        <div className="flex flex-col gap-5 border-t border-line px-4 py-4">
          <fieldset className="grid gap-5 md:grid-cols-2">
            <legend className="mb-3 text-label-lg">Kiedy</legend>
            <Input id="startDate" type="date" label="Dzień startu" {...dayLimits} error={errors.startDate?.message} {...form.register('startDate')} />
            <Select id="startBlock" label="Blok startu" error={errors.startBlock?.message} {...form.register('startBlock')}>
              <BlockOptions />
            </Select>
            <Input id="endDate" type="date" label="Dzień końca" {...dayLimits} error={errors.endDate?.message} {...form.register('endDate')} />
            <Select id="endBlock" label="Blok końca" error={errors.endBlock?.message} {...form.register('endBlock')}>
              <BlockOptions />
            </Select>
            <Input id="startTime" type="time" label="Godzina startu (opcjonalnie)" error={errors.startTime?.message} {...form.register('startTime')} />
            <Input id="endTime" type="time" label="Godzina końca (opcjonalnie)" error={errors.endTime?.message} {...form.register('endTime')} />
          </fieldset>
          <div className="grid gap-5 md:grid-cols-2">
            <Input id="helperCount" type="number" min={0} max={100} label="Liczba pomocników" error={errors.helperCount?.message} {...form.register('helperCount')} />
            <Input id="location" label="Miejsce (opcjonalnie)" error={errors.location?.message} {...form.register('location')} />
          </div>
          <Textarea id="neededItems" label="Potrzebne rzeczy (opcjonalnie)" error={errors.neededItems?.message} {...form.register('neededItems')} />
          <Textarea id="safetyNotes" label="Bezpieczeństwo (opcjonalnie)" error={errors.safetyNotes?.message} {...form.register('safetyNotes')} />
        </div>
      </details>
    </>
  )
}
