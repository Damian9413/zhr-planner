import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiBlob, apiClient, toFieldName } from './apiClient'

afterEach(() => {
  vi.unstubAllGlobals()
})

function mockFetch(response: Response) {
  const fetchMock = vi.fn<typeof fetch>(async () => response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('apiClient', () => {
  it('reads a 409 detail from the response status', async () => {
    mockFetch(
      new Response(JSON.stringify({ title: 'Conflict', status: 500, detail: 'editing is locked' }), {
        status: 409,
      }),
    )

    const error = await apiClient('/api/workplans/1').catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 409, detail: 'editing is locked' })
  })

  it('maps an api key to a form field name', () => {
    expect(toFieldName('StartDate')).toBe('startDate')
    expect(toFieldName('$.date')).toBe('date')
  })

  it('maps validation errors onto form field names', async () => {
    mockFetch(
      new Response(
        JSON.stringify({
          title: 'One or more validation errors occurred.',
          errors: { StartDate: ['End is before the start.'], '$.date': ['Bad date.'] },
        }),
        { status: 400 },
      ),
    )

    const error = await apiClient('/api/workplans').catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 400,
      fieldErrors: {
        startDate: ['End is before the start.'],
        date: ['Bad date.'],
      },
    })
  })

  it('keeps a login 401 on the form', async () => {
    const onUnauthorized = vi.fn()
    mockFetch(new Response(null, { status: 401 }))

    const error = await apiClient('/api/auth/login', { method: 'POST', onUnauthorized }).catch(
      (caught: unknown) => caught,
    )

    expect(error).toMatchObject({ status: 401, detail: '' })
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('clears the session when a call with a token gets 401', async () => {
    const onUnauthorized = vi.fn()
    mockFetch(new Response(null, { status: 401 }))

    await expect(
      apiClient('/api/workplans', { token: 'old-token', onUnauthorized }),
    ).rejects.toMatchObject({ status: 401 })
    expect(onUnauthorized).toHaveBeenCalledOnce()
  })

  it('sends a file as form data without the json content type', async () => {
    const fetchMock = mockFetch(new Response(JSON.stringify({ id: 1 }), { status: 201 }))
    const form = new FormData()
    form.append('file', new Blob(['%PDF-']), 'plan.pdf')

    await apiClient('/api/files', { method: 'POST', body: form, token: 'token' })

    const init = fetchMock.mock.calls[0][1]
    expect(init?.body).toBe(form)
    expect(init?.headers).not.toHaveProperty('Content-Type')
  })

  it('downloads a file as a blob', async () => {
    mockFetch(new Response('%PDF-1.7', { status: 200 }))

    const blob = await apiBlob('/api/files/1', { token: 'token' })

    expect(await blob.text()).toBe('%PDF-1.7')
  })
})
