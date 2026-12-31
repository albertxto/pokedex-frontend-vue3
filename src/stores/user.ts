import { defineStore } from 'pinia'
import endpoints from '@/config/endpoints'
import { limit } from '@/config/user'
import { httpClient } from '@/plugins/http'
import type {
  AddUserPayload, ChangePasswordPayload, CountResponse, EditUserPayload, PaginatedResponse, User
} from '@/types/api'

interface UserState {
  confirmPassword: string
  email: string
  id: string
  isEmailVerified: boolean
  isLoadingButton: boolean
  isLoadingField: boolean
  isLoadMore: boolean
  isShowModal: boolean
  list: User[]
  listCount: number
  name: string
  page: number
  password: string
  role: string
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    confirmPassword: '',
    email: '',
    id: '',
    isEmailVerified: false,
    isLoadingButton: false,
    isLoadingField: false,
    isLoadMore: false,
    isShowModal: false,
    list: [],
    listCount: 0,
    name: '',
    page: 1,
    password: '',
    role: ''
  }),
  actions: {
    // Reset the form only, the user list is kept
    resetForm () {
      this.confirmPassword = ''
      this.email = ''
      this.id = ''
      this.isLoadingButton = true
      this.isLoadingField = true
      this.isShowModal = false
      this.name = ''
      this.password = ''
      this.role = ''
    },

    async addUser (payload: AddUserPayload) {
      this.isLoadingButton = true
      try {
        const { data } = await httpClient.post<User | null>(endpoints.USERS, payload)
        this.resetForm()
        return data
      } finally {
        this.isLoadingButton = false
      }
    },

    async changePasswordById ({ id, password }: ChangePasswordPayload) {
      this.isLoadingButton = true
      try {
        const { data } = await httpClient.patch<User | null>(`${endpoints.USERS}/${id}`, { password })
        return data
      } finally {
        this.isLoadingButton = false
      }
    },

    async deleteUser (id = '') {
      this.isLoadingButton = true
      try {
        const { data } = await httpClient.delete(`${endpoints.USERS}/${id}`)
        return data
      } finally {
        this.isLoadingButton = false
      }
    },

    async editUser ({ email, id, name }: EditUserPayload) {
      this.isLoadingButton = true
      try {
        const { data } = await httpClient.patch<User | null>(`${endpoints.USERS}/${id}`, { email, name })
        return data
      } finally {
        this.isLoadingButton = false
      }
    },

    async getUserById (id = '') {
      this.resetForm()
      try {
        const { data } = await httpClient.get<User | null>(`${endpoints.USERS}/${id}`)
        if (data?.id) this.id = data.id
        if (data?.name) this.name = data.name
        if (data?.email) this.email = data.email
        if (data?.role) this.role = data.role
        if (data?.isEmailVerified) this.isEmailVerified = data.isEmailVerified
        return data
      } finally {
        this.isLoadingButton = false
        this.isLoadingField = false
      }
    },

    async getUserList (nextPage = false) {
      this.isLoadingButton = true

      if (!nextPage) {
        this.isLoadingField = true
        this.list = []
        this.page = 1
      }

      const { page } = this

      try {
        const { data } = await httpClient
          .get<PaginatedResponse<User>>(`${endpoints.USERS}/?limit=${limit}&page=${page}`)
        const { results } = data

        this.list.push(...results)

        this.isLoadMore = results.length === limit
        if (this.isLoadMore) this.page = page + 1

        return data
      } finally {
        this.isLoadingButton = false
        if (!nextPage) this.isLoadingField = false
      }
    },

    async getUserListCount () {
      const { data } = await httpClient.get<CountResponse>(`${endpoints.USERS}${endpoints.COUNT}`)
      this.listCount = data.totalResults || 0
      return data
    }
  }
})
