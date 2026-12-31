import { storeToRefs } from 'pinia'
import { getServerMessage } from '@/plugins/http'
import { useUserStore } from '@/stores/user'
import type { AddUserPayload, ChangePasswordPayload, EditUserPayload } from '@/types/api'

export const useUser = () => {
  const userStore = useUserStore()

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
  } = storeToRefs(userStore)

  // Method
  const addUser = async (payload: AddUserPayload) => {
    try {
      const response = await userStore.addUser(payload)
      if (response?.id) {
        return 'Successfully added user'
      }
    } catch (error) {
      const message = getServerMessage(error)
      if (message) throw message
    }
  }

  const changePasswordById = async (payload: ChangePasswordPayload) => {
    try {
      const response = await userStore.changePasswordById(payload)
      if (response?.id) {
        return 'Password changed successfully'
      }
    } catch (error) {
      const message = getServerMessage(error)
      if (message) throw message
    }
  }

  const closeModal = () => {
    isShowModal.value = false
    userId.value = ''
    userEmail.value = ''
  }

  const editUser = async (payload: EditUserPayload) => {
    try {
      const response = await userStore.editUser(payload)
      if (response?.id) {
        return 'Successfully updated user'
      }
    } catch (error) {
      const message = getServerMessage(error)
      if (message) throw message
    }
  }

  const deleteUser = async () => {
    if (userId.value) {
      try {
        await userStore.deleteUser(userId.value)
        await getUserList()
        closeModal()
      } catch (error) {
        console.error(error)
      }
    }
  }

  const getUserById = async (id = '') => {
    try {
      await userStore.getUserById(id)
    } catch (error) {
      console.error(error)
    }
  }

  const getUserList = async (nextPage = false) => {
    try {
      await userStore.getUserList(nextPage)
    } catch (error) {
      console.error(error)
    }
  }

  const getUserListCount = async () => {
    try {
      await userStore.getUserListCount()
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
