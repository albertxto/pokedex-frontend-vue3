import { expect, it } from 'vitest'
import { useNotification } from '@/composables/notification'

it('dismisses one or all messages', () => {
  const {
    dismissAllNotifications, dismissErrorNotification, dismissSuccessNotification, errorMessage,
    successMessage
  } = useNotification()
  const show = () => {
    errorMessage.value = 'Error'
    successMessage.value = 'Success'
  }

  show()
  dismissErrorNotification()
  expect([errorMessage.value, successMessage.value]).toEqual(['', 'Success'])

  show()
  dismissSuccessNotification()
  expect([errorMessage.value, successMessage.value]).toEqual(['Error', ''])

  show()
  dismissAllNotifications()
  expect([errorMessage.value, successMessage.value]).toEqual(['', ''])
})
