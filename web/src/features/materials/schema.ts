import { z } from 'zod'
import type { MaterialRequest, MaterialResponse } from '../../shared/api/types'

export type TextMaterialKind = 'Note' | 'Link'

// same rule as MaterialRules.IsWebLink in the api
export function isWebLink(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function linkHost(value: string) {
  return isWebLink(value) ? new URL(value).hostname : value
}

// same limits as MaterialRequest, the kind decides which field is needed
export function makeMaterialSchema(kind: TextMaterialKind) {
  return z
    .object({
      title: z.string().trim().min(1, 'Podaj tytuł.').max(200, 'Maksymalnie 200 znaków.'),
      text: z.string().max(4000, 'Maksymalnie 4000 znaków.'),
      url: z.string().trim().max(1000, 'Maksymalnie 1000 znaków.'),
    })
    .superRefine((values, ctx) => {
      if (kind === 'Note' && values.text.trim() === '') ctx.addIssue({ code: 'custom', path: ['text'], message: 'Wpisz treść notatki.' })
      if (kind === 'Link' && !isWebLink(values.url)) ctx.addIssue({ code: 'custom', path: ['url'], message: 'Adres musi zaczynać się od http:// albo https://.' })
    })
}

export type MaterialFormValues = z.input<ReturnType<typeof makeMaterialSchema>>

export const emptyMaterial: MaterialFormValues = { title: '', text: '', url: '' }

export function materialToForm(material: MaterialResponse): MaterialFormValues {
  return { title: material.title, text: material.text ?? '', url: material.url ?? '' }
}

export function formToMaterialRequest(kind: TextMaterialKind, values: MaterialFormValues): MaterialRequest {
  return {
    kind,
    title: values.title.trim(),
    text: kind === 'Note' ? values.text : null,
    url: kind === 'Link' ? values.url.trim() : null,
  }
}
