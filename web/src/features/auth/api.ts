type ApiOptions = {
  method?: string
  token?: string
  body?: unknown
  onUnauthorized?: () => void
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number }

export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<ApiResult<T> | null> {
  const headers: Record<string, string> = {}
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  if (options.token) headers.Authorization = `Bearer ${options.token}`

  let response: Response
  try {
    response = await fetch(path, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
  } catch {
    return { ok: false, status: 0 }
  }

  // a sent token that the API rejects ends the session
  if (response.status === 401) {
    if (options.token) options.onUnauthorized?.()
    return null
  }

  if (!response.ok) return { ok: false, status: response.status }
  return { ok: true, data: (await response.json()) as T }
}
