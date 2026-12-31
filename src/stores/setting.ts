import { defineStore } from 'pinia'

export const useSettingStore = defineStore('setting', {
  state: () => ({
    darkMode: false
  }),
  actions: {
    toggleDarkMode (payload: boolean | null = null) {
      const toggle = payload !== null ? payload : !this.darkMode
      document.documentElement.classList[toggle ? 'add' : 'remove']('dark')
      localStorage.setItem('darkMode', String(toggle))
      this.darkMode = toggle
    }
  }
})
