import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError } from './apiClient'

// put each 400 message on the form field with the same name
export function applyFieldErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>, fields: Path<T>[]) {
  for (const [key, message] of serverFieldErrors(error)) {
    const field = fields.find((name) => name === key)
    if (field) setError(field, { message })
  }
}

// field errors from a 400, keys already match form field names
export function serverFieldErrors(error: unknown): [string, string][] {
  if (!(error instanceof ApiError) || error.status !== 400) return []
  return Object.entries(error.fieldErrors).flatMap(([field, messages]) => (messages[0] ? [[field, messages[0]]] : []))
}

// text above the form for 403, 404 and 409 or anything without a field
export function formErrorText(error: unknown) {
  if (!error) return ''
  if (error instanceof ApiError) {
    if (error.status === 400 && Object.keys(error.fieldErrors).length > 0) return ''
    return error.detail || error.title || 'Nie udało się zapisać.'
  }
  return 'API nie odpowiada.'
}
