// same limits as AttachmentRules in the api, only to save a round trip
export const MAX_ATTACHMENT_MB = 5

export function attachmentProblem(file: File) {
  if (!file.name.toLowerCase().endsWith('.pdf')) return 'Dodaj plik PDF.'
  if (file.size > MAX_ATTACHMENT_MB * 1024 * 1024) return `Plik może mieć najwyżej ${MAX_ATTACHMENT_MB} MB.`
  return null
}
