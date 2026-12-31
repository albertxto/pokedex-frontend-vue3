import { describe, expect, it } from 'vitest'
import { useUserStore } from '@/stores/user'
import { createUser, mockApi } from '../helpers'

const createList = (length: number, prefix = 'a') => ({
  results: Array.from({ length }, (_, index) => createUser({ id: `${prefix}${index}` }))
})

describe('addUser', () => {
  const payload = { email: 'ash@example.test', name: 'Ash', password: 'secret', role: 'user' }

  it('sends the user and resets the form', async () => {
    const requests = mockApi({ 'POST /users': { body: createUser(), status: 201 } })
    const store = useUserStore()
    store.$patch({ ...payload, confirmPassword: 'secret', list: [createUser()] })

    const promise = store.addUser(payload)
    expect(store.isLoadingButton).toBe(true)

    expect(await promise).toEqual(createUser())
    expect(requests[0].body).toEqual(payload)
    expect(store).toMatchObject({
      confirmPassword: '', email: '', isLoadingButton: false, name: '', password: '', role: ''
    })
    expect(store.list).toHaveLength(1)
  })

  it('keeps the form when the request fails', async () => {
    const store = useUserStore()
    store.$patch(payload)
    await expect(store.addUser(payload)).rejects.toThrow()
    expect(store).toMatchObject({ ...payload, isLoadingButton: false })
  })
})

describe('changePasswordById', () => {
  it('sends the password only', async () => {
    const requests = mockApi({ 'PATCH /users/u1': { body: createUser() } })
    const store = useUserStore()

    const promise = store.changePasswordById({ id: 'u1', password: 'secret' })
    expect(store.isLoadingButton).toBe(true)

    expect(await promise).toEqual(createUser())
    expect(requests[0].body).toEqual({ password: 'secret' })
    expect(store.isLoadingButton).toBe(false)
  })
})

describe('editUser', () => {
  it('sends the email and name only', async () => {
    const requests = mockApi({ 'PATCH /users/u1': { body: createUser() } })
    const store = useUserStore()

    const promise = store.editUser({ email: 'red@example.test', id: 'u1', name: 'Red' })
    expect(store.isLoadingButton).toBe(true)

    expect(await promise).toEqual(createUser())
    expect(requests[0].body).toEqual({ email: 'red@example.test', name: 'Red' })
    expect(store.isLoadingButton).toBe(false)
  })
})

describe('deleteUser', () => {
  it('deletes the user', async () => {
    const requests = mockApi({ 'DELETE /users/u1': { status: 204 } })
    const store = useUserStore()

    const promise = store.deleteUser('u1')
    expect(store.isLoadingButton).toBe(true)
    await promise

    expect(requests).toHaveLength(1)
    expect(store.isLoadingButton).toBe(false)
  })

  it('stops loading when the request fails', async () => {
    const store = useUserStore()
    await expect(store.deleteUser()).rejects.toThrow()
    expect(store.isLoadingButton).toBe(false)
  })
})

describe('getUserById', () => {
  it('fills the form', async () => {
    mockApi({ 'GET /users/u1': { body: createUser() } })
    const store = useUserStore()
    store.password = 'old input'

    const promise = store.getUserById('u1')
    expect(store).toMatchObject({ isLoadingButton: true, isLoadingField: true })
    await promise

    expect(store).toMatchObject({
      ...createUser(), isLoadingButton: false, isLoadingField: false, password: ''
    })
  })

  it.each([undefined, {}])('leaves the form empty for the response %o', async (body) => {
    mockApi({ 'GET /users/u1': { body } })
    const store = useUserStore()
    store.name = 'Previous user'
    await store.getUserById('u1')
    expect(store).toMatchObject({ email: '', id: '', isEmailVerified: false, name: '', role: '' })
  })

  it('stops loading when the request fails', async () => {
    const store = useUserStore()
    await expect(store.getUserById()).rejects.toThrow()
    expect(store).toMatchObject({ isLoadingButton: false, isLoadingField: false })
  })
})

describe('getUserList', () => {
  it('replaces the list with the first page', async () => {
    mockApi({ 'GET /users/?limit=10&page=1': { body: createList(1) } })
    const store = useUserStore()
    store.$patch({ list: [createUser({ id: 'old' })], page: 3 })

    const promise = store.getUserList()
    expect(store).toMatchObject({ isLoadingButton: true, isLoadingField: true, list: [] })
    await promise

    expect(store).toMatchObject({
      isLoadingButton: false, isLoadingField: false, isLoadMore: false, page: 1
    })
    expect(store.list.map(({ id }) => id)).toEqual(['a0'])
  })

  it('adds the next page to the list', async () => {
    mockApi({
      'GET /users/?limit=10&page=1': { body: createList(10) },
      'GET /users/?limit=10&page=2': { body: createList(1, 'b') }
    })
    const store = useUserStore()

    await store.getUserList()
    expect(store).toMatchObject({ isLoadMore: true, page: 2 })

    const promise = store.getUserList(true)
    expect(store.isLoadingField).toBe(false)
    await promise

    expect(store.list).toHaveLength(11)
    expect(store.list[10].id).toBe('b0')
    expect(store.isLoadMore).toBe(false)
  })
})

describe('getUserListCount', () => {
  it.each([[{ totalResults: 7 }, 7], [{}, 0]])('reads the count from %o', async (body, count) => {
    mockApi({ 'GET /users/count': { body } })
    const store = useUserStore()
    await store.getUserListCount()
    expect(store.listCount).toBe(count)
  })
})
