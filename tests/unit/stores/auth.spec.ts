import { describe, expect, it, vi } from 'vitest'
import router from '@/router'
import { useAuthStore } from '@/stores/auth'
import { createToken, createUser, mockApi } from '../helpers'

vi.mock('@/router', () => ({ default: { push: vi.fn() } }))

const tokens = { access: { token: 'access' }, refresh: { token: 'refresh' } }
const guest = { email: '', id: '', name: '', role: '' }

describe('init', () => {
  it('restores the session from local storage', () => {
    const accessToken = createToken({ role: 'admin', sub: 'u7' })
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('refreshToken', 'refresh')
    const store = useAuthStore()

    store.init()

    expect(store.$state).toMatchObject({
      accessToken,
      currentUser: { email: 'ash@example.test', id: 'u7', name: 'Ash', role: 'admin' },
      refreshToken: 'refresh'
    })
    expect(store.isAuthenticated).toBe(true)
  })

  it('stays signed out without saved tokens', () => {
    const store = useAuthStore()
    store.init()
    expect(store.isAuthenticated).toBe(false)
    expect(store.refreshToken).toBe('')
    expect(store.currentUser).toEqual(guest)
  })
})

describe('login', () => {
  it('saves the tokens and the user', async () => {
    const requests = mockApi({ 'POST /auth/login': { body: { tokens, user: createUser() } } })
    const store = useAuthStore()
    store.isRetryToken = false
    const payload = { email: 'ash@example.test', password: 'secret' }

    const promise = store.login(payload)
    expect(store.isLoading).toBe(true)
    await promise

    expect(requests[0].body).toEqual(payload)
    expect(store.$state).toEqual({
      accessToken: 'access',
      currentUser: { email: 'ash@example.test', id: 'u1', name: 'Ash', role: 'user' },
      isLoading: false,
      isRetryToken: true,
      refreshToken: 'refresh'
    })
    expect(localStorage.getItem('accessToken')).toBe('access')
    expect(localStorage.getItem('refreshToken')).toBe('refresh')
  })

  it.each([{ tokens }, { user: createUser() }])('stays signed out when the response is incomplete', async (body) => {
    mockApi({ 'POST /auth/login': { body } })
    const store = useAuthStore()
    await store.login({ email: '', password: '' })
    expect(store.isAuthenticated).toBe(false)
  })

  it('stops loading when the login fails', async () => {
    mockApi({ 'POST /auth/login': { status: 400 } })
    const store = useAuthStore()
    await expect(store.login({ email: '', password: '' })).rejects.toThrow()
    expect(store.isLoading).toBe(false)
  })
})

describe('logout', () => {
  it.each([204, 500])('clears the session when the server answers %i', async (status) => {
    const requests = mockApi({ 'POST /auth/logout': { status } })
    const store = useAuthStore()
    store.setTokens(tokens)
    store.setCurrentUser(createUser())

    await store.logout().catch(() => {})

    expect(requests[0].body).toEqual({ refreshToken: 'refresh' })
    expect(store.$state).toMatchObject({
      accessToken: '', currentUser: guest, isLoading: false, refreshToken: ''
    })
    expect(localStorage).toHaveLength(0)
    expect(router.push).toHaveBeenCalledWith({ name: 'login' })
  })
})

describe('refreshAccessToken', () => {
  it('saves the new tokens and reads the user from the new token', async () => {
    const access = { token: createToken({ name: 'Red' }) }
    const requests = mockApi({
      'POST /auth/refresh-tokens': { body: { access, refresh: { token: 'next' } } }
    })
    const store = useAuthStore()
    store.refreshToken = 'refresh'

    await store.refreshAccessToken()

    expect(requests[0].body).toEqual({ refreshToken: 'refresh' })
    expect(store.accessToken).toBe(access.token)
    expect(store.refreshToken).toBe('next')
    expect(store.currentUser.name).toBe('Red')
  })
})

describe('register', () => {
  const payload = { email: 'ash@example.test', name: 'Ash', password: 'secret' }

  it('returns the response without signing in', async () => {
    const requests = mockApi({ 'POST /auth/register': { body: { user: createUser() }, status: 201 } })
    const store = useAuthStore()

    const promise = store.register(payload)
    expect(store.isLoading).toBe(true)

    expect(await promise).toEqual({ user: createUser() })
    expect(requests[0].body).toEqual(payload)
    expect(store.isLoading).toBe(false)
    expect(store.isAuthenticated).toBe(false)
  })

  it('stops loading when the registration fails', async () => {
    mockApi({ 'POST /auth/register': { status: 400 } })
    const store = useAuthStore()
    await expect(store.register(payload)).rejects.toThrow()
    expect(store.isLoading).toBe(false)
  })
})
