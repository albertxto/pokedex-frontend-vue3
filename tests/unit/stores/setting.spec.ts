import { describe, expect, it } from 'vitest'
import { useSettingStore } from '@/stores/setting'

const isPageDark = () => document.documentElement.classList.contains('dark')

describe('toggleDarkMode', () => {
  it('switches between dark and light', () => {
    const store = useSettingStore()

    store.toggleDarkMode()
    expect([store.darkMode, isPageDark(), localStorage.getItem('darkMode')]).toEqual([true, true, 'true'])

    store.toggleDarkMode()
    expect([store.darkMode, isPageDark(), localStorage.getItem('darkMode')]).toEqual([false, false, 'false'])
  })

  it('sets the given mode', () => {
    const store = useSettingStore()

    store.toggleDarkMode(true)
    store.toggleDarkMode(true)
    expect([store.darkMode, isPageDark()]).toEqual([true, true])

    store.toggleDarkMode(false)
    expect([store.darkMode, isPageDark()]).toEqual([false, false])
  })
})
