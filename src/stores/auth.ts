import { defineStore } from 'pinia'
import endpoints from '@/config/endpoints'
import { httpClient, type HttpResponse } from '@/plugins/http'
import router from '@/router'
import type {
  CurrentUser, LoginPayload, LoginResponse, RegisterPayload, RegisterResponse, Tokens
} from '@/types/api'
import { parseJwt } from '@/utils/stringFormat'

interface AuthState {
  accessToken: string
  currentUser: CurrentUser
  isLoading: boolean
  isRetryToken: boolean
  refreshToken: string
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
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

    setCurrentUser ({ email = '', id = '', name = '', role = '' }: Partial<CurrentUser> = {}) {
      this.currentUser = { email, id, name, role }
    },

    setCurrentUserFromToken (token: string) {
      const { email, sub, name, role } = parseJwt(token)
      this.setCurrentUser({ email, id: sub, name, role })
    },

    setTokens ({ access, refresh }: Tokens) {
      this.accessToken = access.token
      this.refreshToken = refresh.token
      this.isRetryToken = true

      localStorage.setItem('accessToken', access.token)
      localStorage.setItem('refreshToken', refresh.token)
    },

    async login (payload: LoginPayload): Promise<LoginResponse> {
      this.isLoading = true
      try {
        const { data } = await httpClient.post<LoginResponse>(endpoints.AUTH.LOGIN, payload)
        if (data.tokens && data.user) {
          this.setTokens(data.tokens)
          this.setCurrentUser(data.user)
        }
        return data
      } finally {
        this.isLoading = false
      }
    },

    async logout (): Promise<HttpResponse> {
      this.isLoading = true
      try {
        return await httpClient.post(endpoints.AUTH.LOGOUT, { refreshToken: this.refreshToken })
      } finally {
        this.reset()
      }
    },

    async refreshAccessToken (): Promise<void> {
      const { data } = await httpClient
        .post<Tokens>(endpoints.AUTH.REFRESH_TOKEN, { refreshToken: this.refreshToken })
      this.setTokens(data)
      this.setCurrentUserFromToken(data.access.token)
    },

    async register (payload: RegisterPayload): Promise<RegisterResponse | null> {
      this.isLoading = true
      try {
        const { data } = await httpClient
          .post<RegisterResponse | null>(endpoints.AUTH.REGISTER, payload)
        return data
      } finally {
        this.isLoading = false
      }
    }
  }
})
