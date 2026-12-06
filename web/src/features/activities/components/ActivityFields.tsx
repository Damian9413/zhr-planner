import type { UseFormReturn } from 'react-hook-form'
import type { StaffMemberResponse, WorkPlanResponse } from '../../../shared/api/types'
import { scheduleBlockLabel } from '../../../shared/format/labels'
import { Input, Select, Textarea } from '../../../shared/ui/Input'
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

type ActivityFieldsProps = {
  form: UseFormReturn<ActivityFormValues>
  plan: WorkPlanResponse
  staff: StaffMemberResponse[]
}

// every field of an activity, the same for a new one and an edit
export function ActivityFields({ form, plan, staff }: ActivityFieldsProps) {
  const errors = form.formState.errors
  const dayLimits = { min: plan.startDate, max: plan.endDate }

  return (
    <>
      <Input id="name" label="Nazwa zajęć" error={errors.name?.message} {...form.register('name')} />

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

      <ResponsibleFields form={form} staff={staff} />
      <div className="grid gap-5 md:grid-cols-2">
        <Input id="helperCount" type="number" min={0} max={100} label="Liczba pomocników" error={errors.helperCount?.message} {...form.register('helperCount')} />
        <Input id="location" label="Miejsce (opcjonalnie)" error={errors.location?.message} {...form.register('location')} />
      </div>
      <Textarea id="description" label="Cel i opis (opcjonalnie)" error={errors.description?.message} {...form.register('description')} />
      <StepsEditor form={form} staff={staff} />
      <Textarea id="neededItems" label="Potrzebne rzeczy (opcjonalnie)" error={errors.neededItems?.message} {...form.register('neededItems')} />
      <Textarea id="safetyNotes" label="Bezpieczeństwo (opcjonalnie)" error={errors.safetyNotes?.message} {...form.register('safetyNotes')} />
    </>
  )
}
