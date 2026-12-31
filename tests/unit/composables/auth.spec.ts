import { describe, expect, it, vi } from 'vitest'
import { useAuth } from '@/composables/auth'
import { useAuthStore } from '@/stores/auth'
import { allowConsoleError, createUser, mockApi, settle, withSetup } from '../helpers'

vi.mock('@/router', () => ({ default: { push: vi.fn() } }))

const credentials = { email: 'ash@example.test', password: 'secret' }

describe('current user', () => {
  it('follows the auth store', async () => {
    const { result } = await withSetup(useAuth)
    expect(result.isAuthenticated.value).toBe(false)

    useAuthStore().$patch({ accessToken: 'token', currentUser: createUser({ role: 'admin' }) })

    expect(result.isAuthenticated.value).toBe(true)
    expect(result.currentUserId.value).toBe('u1')
    expect(result.currentUserRole.value).toBe('admin')
  })

  it('recognizes admins', async () => {
    const { result: { isUserRoleAdmin } } = await withSetup(useAuth)
    expect(isUserRoleAdmin('admin')).toBe(true)
    expect(isUserRoleAdmin('user')).toBe(false)
    expect(isUserRoleAdmin()).toBe(false)
  })
})

describe('login', () => {
  it('opens the dashboard', async () => {
    mockApi({
      'POST /auth/login': {
        body: { tokens: { access: { token: 'a' }, refresh: { token: 'r' } }, user: createUser() }
      }
    })
    const { result, router } = await withSetup(useAuth, '/auth/login')
    await result.login(credentials)
    await settle()
    expect(router.currentRoute.value.name).toBe('dashboard')
  })

  it('throws the message of the server', async () => {
    mockApi({ 'POST /auth/login': { body: { message: 'Incorrect email or password' }, status: 400 } })
    const { result, router } = await withSetup(useAuth, '/auth/login')
    await expect(result.login(credentials)).rejects.toBe('Incorrect email or password')
    expect(router.currentRoute.value.name).toBe('login')
  })

  it('stays on the page without a message from the server', async () => {
    const { result, router } = await withSetup(useAuth, '/auth/login')
    await expect(result.login(credentials)).resolves.toBeUndefined()
    expect(router.currentRoute.value.name).toBe('login')
  })
})

describe('logout', () => {
  it('ends the session', async () => {
    mockApi({ 'POST /auth/logout': { status: 204 } })
    useAuthStore().accessToken = 'token'
    const { result } = await withSetup(useAuth)
    await result.logout()
    expect(result.isAuthenticated.value).toBe(false)
  })

  it('ends the session and logs the error when the request fails', async () => {
    const consoleError = allowConsoleError()
    useAuthStore().accessToken = 'token'
    const { result } = await withSetup(useAuth)
    await result.logout()
    expect(result.isAuthenticated.value).toBe(false)
    expect(consoleError).toHaveBeenCalledOnce()
  })
})

describe('register', () => {
  const payload = { ...credentials, name: 'Ash' }

  it.each([
    [{ user: createUser() }, 'Successfully register'], [{}, undefined], [undefined, undefined]
  ])('turns %o into %s', async (body, message) => {
    mockApi({ 'POST /auth/register': { body } })
    const { result } = await withSetup(useAuth)
    expect(await result.register(payload)).toBe(message)
  })

  it('throws the message of the server', async () => {
    mockApi({ 'POST /auth/register': { body: { message: 'Email already taken' }, status: 400 } })
    const { result } = await withSetup(useAuth)
    await expect(result.register(payload)).rejects.toBe('Email already taken')
  })

  it('returns nothing without a message from the server', async () => {
    const { result } = await withSetup(useAuth)
    expect(await result.register(payload)).toBeUndefined()
  })
})
