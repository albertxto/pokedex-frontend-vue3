import { defineStore } from 'pinia'
import endpoints from '@/config/endpoints'
import { httpClient } from '@/plugins/http'
import router from '@/router'
import { parseJwt } from '@/utils/stringFormat'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    accessToken: '',
    currentUser: {
      email: '',
      id: '',
      name: '',
      role: ''
    },
    isLoading: false,
    isRetryToken: true,
    refreshToken: ''
  }),
  getters: {
    isAuthenticated: (state) => !!state.accessToken
  },
  actions: {
    // Restore the session from local storage
    init () {
      const accessToken = localStorage.getItem('accessToken')
      if (accessToken) {
        this.accessToken = accessToken
        this.setCurrentUserFromToken(accessToken)
      }

      this.refreshToken = localStorage.getItem('refreshToken') || ''
    },

    reset () {
      // Remove tokens from store
      this.accessToken = ''
      this.setCurrentUser()
      this.isLoading = false
      this.refreshToken = ''

      // Remove tokens from local storage
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')

      // Redirect to login
      router.push({ name: 'login' })
    },

    setCurrentUser ({ email = '', id = '', name = '', role = '' } = {}) {
      this.currentUser = { email, id, name, role }
    },

    setCurrentUserFromToken (token) {
      const { email, sub, name, role } = parseJwt(token)
      this.setCurrentUser({ email, id: sub, name, role })
    },

    setTokens ({ access, refresh }) {
      this.accessToken = access.token
      this.refreshToken = refresh.token
      this.isRetryToken = true

      localStorage.setItem('accessToken', access.token)
      localStorage.setItem('refreshToken', refresh.token)
    },

    async login (payload = { email: '', password: '' }) {
      this.isLoading = true
      try {
        const { data } = await httpClient.post(endpoints.AUTH.LOGIN, payload)
        if (data.tokens && data.user) {
          this.setTokens(data.tokens)
          this.setCurrentUser(data.user)
        }
        return data
      } finally {
        this.isLoading = false
      }
    },

    async logout () {
      this.isLoading = true
      try {
        return await httpClient.post(endpoints.AUTH.LOGOUT, { refreshToken: this.refreshToken })
      } finally {
        this.reset()
      }
    },

    async refreshAccessToken () {
      const { data } = await httpClient
        .post(endpoints.AUTH.REFRESH_TOKEN, { refreshToken: this.refreshToken })
      this.setTokens(data)
      this.setCurrentUserFromToken(data.access.token)
    },

    async register (payload) {
      this.isLoading = true
      try {
        const { data } = await httpClient.post(endpoints.AUTH.REGISTER, payload)
        return data
      } finally {
        this.isLoading = false
      }
    }
  }
})
