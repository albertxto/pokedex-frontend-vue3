import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { App, Component } from 'vue'
import { createToken, settle } from './helpers'

const startApp = async ({ prefersDark = false } = {}) => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: prefersDark })))
  vi.resetModules()
  await import('@/main')
  await settle()

  const { useAuthStore } = await import('@/stores/auth')
  const { useSettingStore } = await import('@/stores/setting')
  const { registerSW } = await import('virtual:pwa-register')
  const { __vue_app__: app } = document.querySelector('#app') as unknown as { __vue_app__: App }

  return {
    app, authStore: useAuthStore(), registerSW: vi.mocked(registerSW), settingStore: useSettingStore()
  }
}

beforeEach(() => {
  window.location.hash = ''
  document.body.innerHTML = '<div id="app"></div>'
})

afterEach(() => {
  vi.useRealTimers()
  Reflect.deleteProperty(navigator, 'serviceWorker')
})

describe('main', () => {
  it('mounts the home page', async () => {
    await startApp()
    expect(document.querySelector('h1')?.textContent).toContain('What Pokémon are you looking for?')
  })

  it('restores the session before the first navigation', async () => {
    localStorage.setItem('accessToken', createToken({ sub: 'u7' }))
    const { authStore } = await startApp()
    expect(authStore.isAuthenticated).toBe(true)
    expect(authStore.currentUser.id).toBe('u7')
  })

  it.each([
    ['follows a dark system theme', null, true, true],
    ['follows a light system theme', null, false, false],
    ['prefers a saved dark mode', 'true', false, true],
    ['prefers a saved light mode', 'false', true, false]
  ])('%s', async (_, saved, prefersDark, expected) => {
    if (saved) localStorage.setItem('darkMode', saved)
    const { settingStore } = await startApp({ prefersDark })
    expect(settingStore.darkMode).toBe(expected)
    expect(document.documentElement.classList.contains('dark')).toBe(expected)
  })

  it.each([
    'AppButton', 'AppCard', 'AppCheckbox', 'AppInput', 'AppModal', 'AppNotification', 'AppRadio',
    'AppSelect', 'AppSkeleton', 'AppTable', 'AppTabs', 'AppTd'
  ])('registers %s globally', async (name) => {
    const { app } = await startApp()
    const { __asyncLoader: load } = app.component(name) as unknown as {
      __asyncLoader: () => Promise<Component & { __name: string }>
    }
    expect((await load()).__name).toBe(name)
  })
})

describe('service worker', () => {
  it('is not registered without browser support', async () => {
    const { registerSW } = await startApp()
    expect(registerSW).not.toHaveBeenCalled()
  })

  it('checks for updates every hour', async () => {
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: {} })
    const { registerSW } = await startApp()
    const options = registerSW.mock.calls[0][0]!
    const update = vi.fn()
    vi.useFakeTimers()

    options.onNeedRefresh?.()
    options.onOfflineReady?.()
    options.onRegistered?.(undefined)
    options.onRegistered?.({ update } as unknown as ServiceWorkerRegistration)
    expect(update).not.toHaveBeenCalled()

    vi.advanceTimersByTime(2 * 60 * 60 * 1000)
    expect(update).toHaveBeenCalledTimes(2)
  })
})
