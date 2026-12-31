import { describe, expect, it, vi } from 'vitest'
import { getServerMessage, HttpError, httpClient } from '@/plugins/http'
import { useAuthStore } from '@/stores/auth'
import { createToken, mockApi } from '../helpers'

vi.mock('@/router', () => ({ default: { push: vi.fn() } }))

const getError = (promise: Promise<unknown>) => promise.then(
  () => { throw new Error('The request should fail') }, (error) => error
)

describe('httpClient', () => {
  it('sends GET without body, content type or authorization', async () => {
    const requests = mockApi({ 'GET /users/u1': { body: { id: 'u1' } } })

    const response = await httpClient.get('/users/u1')

    expect(response).toMatchObject({ data: { id: 'u1' }, ok: true, status: 200 })
    expect(requests).toEqual([{ key: 'GET /users/u1' }])
  })

  it.each(['patch', 'post'] as const)('sends %s with a JSON body', async (method) => {
    const key = `${method.toUpperCase()} /users`
    const requests = mockApi({ [key]: { body: {}, status: 201 } })

    await httpClient[method]('/users', { name: 'Ash' })

    expect(requests).toEqual([{ body: { name: 'Ash' }, contentType: 'application/json', key }])
  })

  it('returns null for an empty response', async () => {
    mockApi({ 'DELETE /users/u1': { status: 204 } })
    expect(await httpClient.delete('/users/u1')).toMatchObject({ data: null, status: 204 })
  })

  it('returns the text when the response is not JSON', async () => {
    mockApi({ 'GET /health': { body: 'OK' } })
    expect((await httpClient.get('/health')).data).toBe('OK')
  })

  it('sends the access token', async () => {
    useAuthStore().accessToken = 'token'
    const requests = mockApi({ 'GET /users': { body: {} } })

    await httpClient.get('/users')

    expect(requests[0].authorization).toBe('Bearer token')
  })

  it('throws an HttpError with the parsed response', async () => {
    mockApi({ 'GET /users': { body: { message: 'Forbidden' }, status: 403 } })

    const error = await getError(httpClient.get('/users'))

    expect(error).toBeInstanceOf(HttpError)
    expect(error.name).toBe('HttpError')
    expect(error.message).toBe('Request failed with status code 403')
    expect(error.response).toMatchObject({ data: { message: 'Forbidden' }, ok: false, status: 403 })
  })

  it('uses the url as is without a base url', async () => {
    vi.stubEnv('VITE_API_BASE_URL', '')
    vi.resetModules()
    const fetchMock = vi.fn(async () => new Response())
    vi.stubGlobal('fetch', fetchMock)

    const { httpClient: client } = await import('@/plugins/http')
    await client.get('/users')

    expect(fetchMock).toHaveBeenCalledWith('/users', expect.anything())
  })
})

describe('access token refresh', () => {
  it('refreshes an expired token and retries with the new one', async () => {
    const accessToken = createToken()
    const authStore = useAuthStore()
    authStore.$patch({ accessToken: 'expired', refreshToken: 'refresh' })
    const requests = mockApi({
      'GET /users': [{ status: 401 }, { body: { results: [] } }],
      'POST /auth/refresh-tokens': {
        body: { access: { token: accessToken }, refresh: { token: 'next' } }
      }
    })

    expect((await httpClient.get('/users')).data).toEqual({ results: [] })

    expect(requests.map(({ key, authorization }) => [key, authorization])).toEqual([
      ['GET /users', 'Bearer expired'],
      ['POST /auth/refresh-tokens', 'Bearer expired'],
      ['GET /users', `Bearer ${accessToken}`]
    ])
    expect(requests[1].body).toEqual({ refreshToken: 'refresh' })
    expect(authStore.refreshToken).toBe('next')
  })

  it('signs out and reports the original error when the refresh fails', async () => {
    const authStore = useAuthStore()
    authStore.$patch({ accessToken: 'expired', refreshToken: 'expired too' })
    const requests = mockApi({
      'GET /users': { body: { message: 'Please authenticate' }, status: 401 },
      'POST /auth/refresh-tokens': { status: 401 }
    })

    const error = await getError(httpClient.get('/users'))

    expect(getServerMessage(error)).toBe('Please authenticate')
    expect(requests).toHaveLength(2)
    expect(authStore.isAuthenticated).toBe(false)
  })

  it('retries only once', async () => {
    useAuthStore().isRetryToken = false
    const requests = mockApi({ 'GET /users': { status: 401 } })

    await getError(httpClient.get('/users'))

    expect(requests).toHaveLength(1)
  })
})

describe('getServerMessage', () => {
  const createError = (data: unknown) => new HttpError({
    data, headers: new Headers(), ok: false, status: 400
  })

  it('returns the message of the server', () => {
    expect(getServerMessage(createError({ message: 'Email already taken' }))).toBe('Email already taken')
  })

  it('returns undefined when there is none', () => {
    expect(getServerMessage(createError(null))).toBeUndefined()
    expect(getServerMessage(createError({}))).toBeUndefined()
    expect(getServerMessage(new TypeError('Failed to fetch'))).toBeUndefined()
  })
})
