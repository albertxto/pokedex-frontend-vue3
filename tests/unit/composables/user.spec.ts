import { describe, expect, it } from 'vitest'
import { useUser } from '@/composables/user'
import { allowConsoleError, createUser, mockApi } from '../helpers'

describe('forms', () => {
  const user = { email: 'ash@example.test', id: 'u1', name: 'Ash', password: 'secret', role: 'user' }

  it.each([
    ['addUser', 'POST /users', 'Successfully added user'],
    ['changePasswordById', 'PATCH /users/u1', 'Password changed successfully'],
    ['editUser', 'PATCH /users/u1', 'Successfully updated user']
  ] as const)('%s returns or throws a message', async (method, key, message) => {
    const submit = useUser()[method]

    mockApi({ [key]: { body: createUser() } })
    expect(await submit(user)).toBe(message)

    mockApi({ [key]: { status: 204 } })
    expect(await submit(user)).toBeUndefined()

    mockApi({ [key]: { body: { message: 'Email already taken' }, status: 400 } })
    await expect(submit(user)).rejects.toBe('Email already taken')

    // Network errors have no message from the server
    mockApi({})
    expect(await submit(user)).toBeUndefined()
  })
})

describe('modal', () => {
  it('remembers the user until it is closed', () => {
    const { closeModal, isShowModal, openModal, userEmail, userId } = useUser()

    openModal('u1', 'ash@example.test')
    expect([isShowModal.value, userId.value, userEmail.value]).toEqual([true, 'u1', 'ash@example.test'])

    closeModal()
    expect([isShowModal.value, userId.value, userEmail.value]).toEqual([false, '', ''])

    openModal()
    expect([isShowModal.value, userId.value, userEmail.value]).toEqual([true, '', ''])
  })
})

describe('deleteUser', () => {
  it('deletes the user, reloads the list and closes the modal', async () => {
    const requests = mockApi({
      'DELETE /users/u1': { status: 204 },
      'GET /users/?limit=10&page=1': { body: { results: [createUser({ id: 'u2' })] } }
    })
    const { deleteUser, isShowModal, openModal, userList } = useUser()
    openModal('u1')

    await deleteUser()

    expect(requests.map(({ key }) => key)).toEqual(['DELETE /users/u1', 'GET /users/?limit=10&page=1'])
    expect(userList.value.map(({ id }) => id)).toEqual(['u2'])
    expect(isShowModal.value).toBe(false)
  })

  it('keeps the modal open when the request fails', async () => {
    const consoleError = allowConsoleError()
    const { deleteUser, isShowModal, openModal } = useUser()
    openModal('u1')
    await deleteUser()
    expect(consoleError).toHaveBeenCalledOnce()
    expect(isShowModal.value).toBe(true)
  })

  it('does nothing without a selected user', async () => {
    const requests = mockApi({})
    await useUser().deleteUser()
    expect(requests).toEqual([])
  })
})

describe('loading data', () => {
  it('loads a user, the list and the count', async () => {
    mockApi({
      'GET /users/?limit=10&page=1': { body: { results: [createUser()] } },
      'GET /users/count': { body: { totalResults: 7 } },
      'GET /users/u1': { body: createUser() }
    })
    const user = useUser()

    await user.getUserById('u1')
    await user.getUserList()
    await user.getUserListCount()

    expect(user.userName.value).toBe('Ash')
    expect(user.userList.value).toEqual([createUser()])
    expect(user.userListCount.value).toBe(7)
  })

  it.each(['getUserById', 'getUserList', 'getUserListCount'] as const)('%s logs errors', async (method) => {
    const consoleError = allowConsoleError()
    await useUser()[method]()
    expect(consoleError).toHaveBeenCalledOnce()
  })
})
