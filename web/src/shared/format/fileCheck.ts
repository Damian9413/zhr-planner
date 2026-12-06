// same size limit as AttachmentRules in the api, only to save a round trip
export const MAX_FILE_MB = 5

export function fileProblem(file: File, extensions: string[], wrongTypeText: string) {
  const name = file.name.toLowerCase()
  if (!extensions.some((extension) => name.endsWith(extension))) return wrongTypeText
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `Plik może mieć najwyżej ${MAX_FILE_MB} MB.`
  return null
}
