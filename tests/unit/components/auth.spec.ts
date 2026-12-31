import { describe, expect, it, vi } from 'vitest'
import Login from '@/components/auth/login/index.vue'
import Register from '@/components/auth/register/index.vue'
import AppNotification from '@/components/shared/AppNotification.vue'
import { useAuthStore } from '@/stores/auth'
import { createUser, mockApi, mountApp, settle } from '../helpers'

vi.mock('@/router', () => ({ default: { push: vi.fn() } }))

const PASSWORD_MISMATCH = 'Password must be the same as confirm password'

type Wrapper = Awaited<ReturnType<typeof mountApp>>['wrapper']

const submit = async (wrapper: Wrapper, values: Record<string, string>) => {
  for (const [placeholder, value] of Object.entries(values)) {
    await wrapper.find(`input[placeholder="${placeholder}"]`).setValue(value)
  }
  await wrapper.find('form').trigger('submit')
}

const getValues = (wrapper: Wrapper) => wrapper.findAll('input').map(({ element }) => element.value)

describe('Login', () => {
  const credentials = { Email: 'ash@example.test', Password: 'secret' }

  it('links to the registration', async () => {
    const { wrapper } = await mountApp(Login)
    expect(wrapper.find('a[href="/auth/register"]').text()).toBe('Create new account')
  })

  it('signs in and opens the dashboard', async () => {
    const requests = mockApi({
      'POST /auth/login': {
        body: { tokens: { access: { token: 'a' }, refresh: { token: 'r' } }, user: createUser() }
      }
    })
    const { router, wrapper } = await mountApp(Login, { route: '/auth/login' })

    await submit(wrapper, credentials)
    expect(wrapper.find('button[type="submit"]').attributes('disabled')).toBeDefined()
    await settle()

    expect(requests[0].body).toEqual({ email: 'ash@example.test', password: 'secret' })
    expect(useAuthStore().isAuthenticated).toBe(true)
    expect(router.currentRoute.value.name).toBe('dashboard')
    expect(wrapper.find('button[type="submit"]').attributes('disabled')).toBeUndefined()
  })

  it('shows the error of the server until it is dismissed', async () => {
    mockApi({ 'POST /auth/login': { body: { message: 'Incorrect email or password' }, status: 401 } })
    useAuthStore().isRetryToken = false
    const { wrapper } = await mountApp(Login, { route: '/auth/login' })

    await submit(wrapper, credentials)
    await settle()
    expect(wrapper.findComponent(AppNotification).text()).toBe('Incorrect email or password')

    await wrapper.findComponent(AppNotification).find('button').trigger('click')
    expect(wrapper.findComponent(AppNotification).exists()).toBe(false)
  })
})

describe('Register', () => {
  const values = {
    Name: 'Ash', Email: 'ash@example.test', Password: 'secret', 'Confirm Password': 'secret'
  }

  it('links to the login', async () => {
    const { wrapper } = await mountApp(Register)
    expect(wrapper.find('a[href="/auth/login"]').text()).toBe('Login')
  })

  it('creates the account and tells so until it is dismissed', async () => {
    const requests = mockApi({ 'POST /auth/register': { body: { user: createUser() }, status: 201 } })
    const { wrapper } = await mountApp(Register)

    await submit(wrapper, values)
    expect(wrapper.find('button[type="submit"]').attributes('disabled')).toBeDefined()
    await settle()

    expect(requests[0].body).toEqual({ email: 'ash@example.test', name: 'Ash', password: 'secret' })
    expect(getValues(wrapper).slice(0, 3)).toEqual(['', '', ''])
    expect(wrapper.findComponent(AppNotification).text()).toBe('Successfully register')

    await wrapper.findComponent(AppNotification).find('button').trigger('click')
    expect(wrapper.findComponent(AppNotification).exists()).toBe(false)
  })

  it('shows no message when the server does not return a user', async () => {
    mockApi({ 'POST /auth/register': { status: 204 } })
    const { wrapper } = await mountApp(Register)
    await submit(wrapper, values)
    await settle()
    expect(wrapper.findComponent(AppNotification).exists()).toBe(false)
  })

  it('shows the error of the server and keeps the input', async () => {
    mockApi({ 'POST /auth/register': { body: { message: 'Email already taken' }, status: 400 } })
    const { wrapper } = await mountApp(Register)

    await submit(wrapper, values)
    await settle()
    expect(getValues(wrapper)).toEqual(Object.values(values))
    expect(wrapper.findComponent(AppNotification).text()).toBe('Email already taken')

    await wrapper.findComponent(AppNotification).find('button').trigger('click')
    expect(wrapper.findComponent(AppNotification).exists()).toBe(false)
  })

  it('sends nothing when the passwords differ', async () => {
    const requests = mockApi({})
    const { wrapper } = await mountApp(Register)
    await submit(wrapper, { ...values, 'Confirm Password': 'other' })
    await settle()
    expect(wrapper.findComponent(AppNotification).text()).toBe(PASSWORD_MISMATCH)
    expect(requests).toEqual([])
  })
})
