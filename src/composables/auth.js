import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { roles as userRolesConfig } from '@/config/user'
import { useAuthStore } from '@/stores/auth'

export const useAuth = () => {
  const router = useRouter()
  const store = useAuthStore()

  // Computed
  const currentUserId = computed(() => store.currentUser.id)
  const currentUserRole = computed(() => store.currentUser.role)
  const isAuthenticated = computed(() => store.isAuthenticated)

  // Method
  const isUserRoleAdmin = (role = '') => role === userRolesConfig.admin.value

  const login = async (payload) => {
    try {
      await store.login(payload)
      router.push({ name: 'dashboard' })
    } catch (error) {
      if (error.response?.data?.message) {
        throw error.response.data.message
      }
    }
  }

  const logout = async () => {
    try {
      await store.logout()
    } catch (error) {
      console.error(error)
    }
  }

  const register = async (payload) => {
    try {
      const response = await store.register(payload)
      if (response?.user?.id) {
        return 'Successfully register'
      }
    } catch (error) {
      if (error.response?.data?.message) {
        throw error.response.data.message
      }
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
