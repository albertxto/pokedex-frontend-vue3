import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { roles as userRolesConfig } from '@/config/user'
import { getServerMessage } from '@/plugins/http'
import { useAuthStore } from '@/stores/auth'
import type { LoginPayload, RegisterPayload } from '@/types/api'

export const useAuth = () => {
  const router = useRouter()
  const authStore = useAuthStore()

  // Computed
  const currentUserId = computed(() => authStore.currentUser.id)
  const currentUserRole = computed(() => authStore.currentUser.role)
  const isAuthenticated = computed(() => authStore.isAuthenticated)

  // Method
  const isUserRoleAdmin = (role = '') => role === userRolesConfig.admin.value

  const login = async (payload: LoginPayload) => {
    try {
      await authStore.login(payload)
      router.push({ name: 'dashboard' })
    } catch (error) {
      const message = getServerMessage(error)
      if (message) throw message
    }
  }

  const logout = async () => {
    try {
      await authStore.logout()
    } catch (error) {
      console.error(error)
    }
  }

  const register = async (payload: RegisterPayload) => {
    try {
      const response = await authStore.register(payload)
      if (response?.user?.id) {
        return 'Successfully register'
      }
    } catch (error) {
      const message = getServerMessage(error)
      if (message) throw message
    }
  }

  return {
    currentUserId,
    currentUserRole,
    isAuthenticated,
    isUserRoleAdmin,
    login,
    logout,
    register
  }
}
