import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { applyFieldErrors, formErrorText } from '../../../shared/api/formErrors'
import type { HufiecResponse } from '../../../shared/api/types'
import { Input, Select } from '../../../shared/ui/Input'
import { PanelFormFooter, SidePanel } from '../../../shared/ui/SidePanel'
import { useCreateTroop } from '../api'

// same limits as CreateTroopRequest
const troopSchema = z.object({
  shortName: z.string().trim().min(1, 'Podaj krótką nazwę drużyny.').max(50, 'Maksymalnie 50 znaków.'),
  fullName: z.string().trim().max(200, 'Maksymalnie 200 znaków.'),
  hufiecId: z.string().min(1, 'Wybierz hufiec.'),
})

type TroopFormValues = z.input<typeof troopSchema>

const fields: (keyof TroopFormValues)[] = ['shortName', 'fullName', 'hufiecId']
const formId = 'troop-form'

export function TroopPanel({ hufce, onClose }: { hufce: HufiecResponse[]; onClose: () => void }) {
  const form = useForm<TroopFormValues>({
    resolver: zodResolver(troopSchema),
    defaultValues: { shortName: '', fullName: '', hufiecId: hufce.length === 1 ? String(hufce[0]?.id) : '' },
  })
  const create = useCreateTroop()
  const errors = form.formState.errors

  async function onSubmit(values: TroopFormValues) {
    const fullName = values.fullName.trim()
    try {
      await create.mutateAsync({ shortName: values.shortName.trim(), fullName: fullName === '' ? null : fullName, hufiecId: Number(values.hufiecId) })
      onClose()
    } catch (error) {
      applyFieldErrors(error, form.setError, fields)
    }
  }

  const topError = formErrorText(create.error)

  return (
    <SidePanel
      eyebrow="Drużyny"
      title="Nowa drużyna"
      footer={<PanelFormFooter formId={formId} submitLabel="Dodaj drużynę" pending={form.formState.isSubmitting} onCancel={onClose} />}
      onClose={onClose}
    >
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {topError && <p className="text-body-md text-status-changes">{topError}</p>}
        <Input id="shortName" label="Krótka nazwa" placeholder="2 WDH Las" autoComplete="off" error={errors.shortName?.message} {...form.register('shortName')} />
        <Input id="fullName" label="Pełna nazwa (opcjonalnie)" autoComplete="off" error={errors.fullName?.message} {...form.register('fullName')} />
        <Select id="hufiecId" label="Hufiec" error={errors.hufiecId?.message} {...form.register('hufiecId')}>
          <option value="">Wybierz hufiec</option>
          {hufce.map((hufiec) => (
            <option key={hufiec.id} value={hufiec.id}>
              {hufiec.name}
            </option>
          ))}
        </Select>
        <p className="text-label-sm text-on-surface-muted">Dostęp do drużyny dasz w zakładce Użytkownicy: wybierz konto i przypisz je do tej drużyny.</p>
      </form>
    </SidePanel>
  )
}
