import { defineStore } from 'pinia'

export const useSettingStore = defineStore('setting', {
  state: () => ({
    darkMode: false
  }),
  actions: {
    toggleDarkMode (payload = null) {
      const toggle = payload !== null ? payload : !this.darkMode
      document.documentElement.classList[toggle ? 'add' : 'remove']('dark')
      localStorage.setItem('darkMode', toggle)
      this.darkMode = toggle
    }
  }
})
