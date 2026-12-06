export class ApiError extends Error {
  readonly status: number
  readonly title: string
  readonly detail: string
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, title: string, detail: string, fieldErrors: Record<string, string[]>) {
    super(detail || title || 'Request failed')
    this.name = 'ApiError'
    this.status = status
    this.title = title
    this.detail = detail
    this.fieldErrors = fieldErrors
  }
}

export type ApiOptions = {
  method?: string
  body?: unknown
  token?: string | null
  onUnauthorized?: () => void
}

type ProblemBody = {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

// a file goes as form data and the browser sets its own content type
function requestBody(body: unknown) {
  if (body === undefined) return undefined
  return body instanceof FormData ? body : JSON.stringify(body)
}

async function send(path: string, options: ApiOptions) {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (options.body !== undefined && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json'
  if (options.token) headers.Authorization = `Bearer ${options.token}`

  const response = await fetch(path, {
    method: options.method ?? 'GET',
    headers,
    body: requestBody(options.body),
  })

  // a call that already had a token and gets 401 ends the session
  if (response.status === 401) {
    if (options.token) options.onUnauthorized?.()
    throw new ApiError(401, '', '', {})
  }

  if (!response.ok) throw await readProblem(response)
  return response
}

// a file download, errors come back as problem json like everywhere else
export async function apiBlob(path: string, options: ApiOptions = {}): Promise<Blob> {
  const response = await send(path, options)
  return response.blob()
}

export async function apiClient<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const response = await send(path, options)

  // 204 has no json body
  if (response.status === 204) return undefined as T

  const text = await response.text()
  // empty success has no json body
  if (text === '') return undefined as T
  // caller names the response type
  return JSON.parse(text) as T
}

async function readProblem(response: Response) {
  const text = await response.text()
  let title = ''
  let detail = ''
  let fieldErrors: Record<string, string[]> = {}

  if (text !== '') {
    // problem json uses title detail and errors
    const body = JSON.parse(text) as ProblemBody
    title = body.title ?? ''
    detail = body.detail ?? ''
    fieldErrors = mapFieldErrors(body.errors)
  }

  // status comes from the http response even if the json says something else
  return new ApiError(response.status, title, detail, fieldErrors)
}

export function toFieldName(key: string) {
  const withoutPrefix = key.startsWith('$.') ? key.slice(2) : key
  return withoutPrefix.charAt(0).toLowerCase() + withoutPrefix.slice(1)
}

function mapFieldErrors(errors: Record<string, string[]> | undefined) {
  const mapped: Record<string, string[]> = {}
  for (const [key, messages] of Object.entries(errors ?? {})) {
    mapped[toFieldName(key)] = messages
  }
  return mapped
}
