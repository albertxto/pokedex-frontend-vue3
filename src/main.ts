import { createApp, defineAsyncComponent } from 'vue'
import { createPinia } from 'pinia'
import '@/assets/styles/index.css'
import App from '@/App.vue'
import router from '@/router'
import { useAuthStore } from '@/stores/auth'
import { useSettingStore } from '@/stores/setting'
import { registerSW } from 'virtual:pwa-register'

const AppButton = defineAsyncComponent(() => import('@/components/shared/AppButton.vue'))
const AppCard = defineAsyncComponent(() => import('@/components/shared/AppCard.vue'))
const AppCheckbox = defineAsyncComponent(() => import('@/components/shared/AppCheckbox.vue'))
const AppInput = defineAsyncComponent(() => import('@/components/shared/AppInput.vue'))
const AppModal = defineAsyncComponent(() => import('@/components/shared/AppModal.vue'))
const AppNotification = defineAsyncComponent(() => import('@/components/shared/AppNotification.vue'))
const AppRadio = defineAsyncComponent(() => import('@/components/shared/AppRadio.vue'))
const AppSelect = defineAsyncComponent(() => import('@/components/shared/AppSelect.vue'))
const AppSkeleton = defineAsyncComponent(() => import('@/components/shared/AppSkeleton.vue'))
const AppTable = defineAsyncComponent(() => import('@/components/shared/AppTable.vue'))
const AppTabs = defineAsyncComponent(() => import('@/components/shared/AppTabs.vue'))
const AppTd = defineAsyncComponent(() => import('@/components/shared/AppTd.vue'))

// Create vue app
const app = createApp(App)

// Use pinia, must be installed before any store is used
app.use(createPinia())

const authStore = useAuthStore()
const settingStore = useSettingStore()

// Init dark mode
if ((!localStorage.getItem('darkMode') &&
  window.matchMedia('(prefers-color-scheme: dark)').matches) ||
  localStorage.getItem('darkMode') === 'true') {
  settingStore.toggleDarkMode(true)
}

// Init access token and refresh token, the router guards depend on them
authStore.init()

// Use vue router
app.use(router)

// Register component globally
app.component('AppButton', AppButton)
app.component('AppCard', AppCard)
app.component('AppCheckbox', AppCheckbox)
app.component('AppInput', AppInput)
app.component('AppModal', AppModal)
app.component('AppNotification', AppNotification)
app.component('AppRadio', AppRadio)
app.component('AppSelect', AppSelect)
app.component('AppSkeleton', AppSkeleton)
app.component('AppTable', AppTable)
app.component('AppTabs', AppTabs)
app.component('AppTd', AppTd)

// Mount
app.mount('#app')

// Register SW
if ('serviceWorker' in navigator) {
  registerSW({
    onNeedRefresh () {},
    onOfflineReady () {},
    onRegistered (r) {
      // Configure periodic service worker updates every 1 hour
      r && setInterval(() => {
        r.update()
      }, 3600000)
    }
  })
}
