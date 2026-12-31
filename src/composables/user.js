import { storeToRefs } from 'pinia'
import { useUserStore } from '@/stores/user'

export const useUser = () => {
  const store = useUserStore()

  // State
  const {
    confirmPassword: userConfirmPassword,
    email: userEmail,
    id: userId,
    isLoadingButton,
    isLoadingField,
    isLoadMore,
    isShowModal,
    list: userList,
    listCount: userListCount,
    name: userName,
    password: userPassword,
    role: userRole
  } = storeToRefs(store)

  // Method
  const addUser = async (payload) => {
    try {
      const response = await store.addUser(payload)
      if (response?.id) {
        return 'Successfully added user'
      }
    } catch (error) {
      if (error.response?.data?.message) {
        throw error.response.data.message
      }
    }
  }

  const changePasswordById = async (payload) => {
    try {
      const response = await store.changePasswordById(payload)
      if (response?.id) {
        return 'Password changed successfully'
      }
    } catch (error) {
      if (error.response?.data?.message) {
        throw error.response.data.message
      }
    }
  }

  const closeModal = () => {
    isShowModal.value = false
    userId.value = ''
    userEmail.value = ''
  }

  const editUser = async (payload) => {
    try {
      const response = await store.editUser(payload)
      if (response?.id) {
        return 'Successfully updated user'
      }
    } catch (error) {
      if (error.response?.data?.message) {
        throw error.response.data.message
      }
    }
  }

  const deleteUser = async () => {
    if (userId.value) {
      try {
        await store.deleteUser(userId.value)
        await getUserList()
        closeModal()
      } catch (error) {
        console.error(error)
      }
    }
  }

  const getUserById = async (id = '') => {
    try {
      await store.getUserById(id)
    } catch (error) {
      console.error(error)
    }
  }

  const getUserList = async (nextPage = false) => {
    try {
      await store.getUserList(nextPage)
    } catch (error) {
      console.error(error)
    }
  }

  const getUserListCount = async () => {
    try {
      await store.getUserListCount()
    } catch (error) {
      console.error(error)
    }
  }

  const openModal = (id = '', email = '') => {
    isShowModal.value = true
    userId.value = id
    userEmail.value = email
  }

  return {
    addUser,
    changePasswordById,
    closeModal,
    deleteUser,
    editUser,
    getUserById,
    getUserList,
    getUserListCount,
    isLoadingButton,
    isLoadingField,
    isLoadMore,
    isShowModal,
    openModal,
    userConfirmPassword,
    userEmail,
    userId,
    userList,
    userListCount,
    userName,
    userPassword,
    userRole
  }
}
