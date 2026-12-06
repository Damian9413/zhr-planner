import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { applyFieldErrors, formErrorText } from '../../shared/api/formErrors'
import type { MaterialResponse } from '../../shared/api/types'
import { Input, Textarea } from '../../shared/ui/Input'
import { PanelFormFooter, SidePanel } from '../../shared/ui/SidePanel'
import { useSaveMaterial } from './api'
import { emptyMaterial, formToMaterialRequest, makeMaterialSchema, materialToForm, type MaterialFormValues, type TextMaterialKind } from './schema'

const fields: (keyof MaterialFormValues)[] = ['title', 'text', 'url']

const formId = 'material-form'

const panelTitles: Record<TextMaterialKind, { create: string; edit: string }> = {
  Note: { create: 'Nowa notatka', edit: 'Edycja notatki' },
  Link: { create: 'Nowy link', edit: 'Edycja linku' },
}

type MaterialPanelProps = {
  planId: number
  kind: TextMaterialKind
  material?: MaterialResponse
  onClose: () => void
}

// one form for a note and a link, only the main field changes
export function MaterialPanel({ planId, kind, material, onClose }: MaterialPanelProps) {
  const schema = useMemo(() => makeMaterialSchema(kind), [kind])
  const form = useForm<MaterialFormValues>({ resolver: zodResolver(schema), defaultValues: material ? materialToForm(material) : emptyMaterial })
  const save = useSaveMaterial(planId, material?.id)
  const errors = form.formState.errors
  const isNote = kind === 'Note'

  async function onSubmit(values: MaterialFormValues) {
    try {
      await save.mutateAsync(formToMaterialRequest(kind, values))
      onClose()
    } catch (error) {
      applyFieldErrors(error, form.setError, fields)
    }
  }

  return (
    <SidePanel
      eyebrow="Notatki planu"
      title={material ? panelTitles[kind].edit : panelTitles[kind].create}
      subtitle={material?.title}
      footer={<PanelFormFooter formId={formId} submitLabel={material ? 'Zapisz zmiany' : 'Dodaj'} pending={form.formState.isSubmitting} onCancel={onClose} />}
      onClose={onClose}
    >
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {formErrorText(save.error) && <p className="text-body-md text-status-changes">{formErrorText(save.error)}</p>}
        <Input id="title" label="Tytuł" error={errors.title?.message} {...form.register('title')} />
        {isNote ? (
          <Textarea id="text" label="Treść" rows={12} error={errors.text?.message} {...form.register('text')} />
        ) : (
          <Input id="url" type="url" label="Adres" placeholder="https://" error={errors.url?.message} {...form.register('url')} />
        )}
      </form>
    </SidePanel>
  )
}
