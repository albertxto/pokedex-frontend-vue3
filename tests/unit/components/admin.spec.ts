import { describe, expect, it } from 'vitest'
import Dashboard from '@/components/admin/dashboard/index.vue'
import FavoritePokemon from '@/components/admin/favoritePokemon/index.vue'
import PokedexFavoriteCard from '@/components/admin/favoritePokemon/PokedexFavoriteCard.vue'
import Profile from '@/components/admin/profile/index.vue'
import UserAdd from '@/components/admin/users/add/index.vue'
import ChangePassword from '@/components/admin/users/edit/ChangePassword.vue'
import EditProfile from '@/components/admin/users/edit/EditProfile.vue'
import UserEdit from '@/components/admin/users/edit/index.vue'
import UserList from '@/components/admin/users/index.vue'
import AppNotification from '@/components/shared/AppNotification.vue'
import AppSkeleton from '@/components/shared/AppSkeleton.vue'
import PokedexCardSkeleton from '@/components/shared/PokedexCardSkeleton.vue'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import type { User } from '@/types/api'
import {
  clickInModal, createUser, findByText, IntersectionObserverStub, mockApi, mountApp, settle
} from '../helpers'

type Wrapper = Awaited<ReturnType<typeof mountApp>>['wrapper']

const signIn = (role: string) => {
  useAuthStore().$patch({ accessToken: 'token', currentUser: createUser({ role }) })
}

const fill = async (wrapper: Wrapper, values: Record<string, string>) => {
  for (const [placeholder, value] of Object.entries(values)) {
    await wrapper.find(`input[placeholder="${placeholder}"]`).setValue(value)
  }
}

const submit = async (wrapper: Wrapper) => {
  await wrapper.find('form').trigger('submit')
  await settle()
}

// Read the notification, then dismiss it
const dismissNotification = async (wrapper: Wrapper) => {
  const notification = wrapper.findComponent(AppNotification)
  const text = notification.text()
  await notification.find('button').trigger('click')
  expect(wrapper.findComponent(AppNotification).exists()).toBe(false)
  return text
}

describe('Dashboard', () => {
  it('shows the counts', async () => {
    mockApi({
      'GET /pokedex/list/count': { body: { totalResults: 7 } },
      'GET /users/count': { body: { totalResults: 12 } }
    })
    const { wrapper } = await mountApp(Dashboard)
    const cards = wrapper.findAll('h5').map((title) => [title.text(), title.element.nextElementSibling?.textContent?.trim()])
    expect(cards).toEqual([['POKÉMON', (1025).toLocaleString()], ['USERS', '12'], ['FAVORITES', '7']])
  })
})

describe('FavoritePokemon', () => {
  const list = (page: number) => `GET /pokedex/list/?limit=10&page=${page}`
  const results = (length: number, start = 1) => ({
    results: Array.from({ length }, (_, index) => ({ pokemon: start + index }))
  })

  it('shows placeholders and then the favorites, page by page', async () => {
    mockApi({ [list(1)]: { body: results(10) }, [list(2)]: { body: results(1, 11) } })
    const { wrapper } = await mountApp(FavoritePokemon)
    expect(wrapper.findAllComponents(PokedexFavoriteCard)).toHaveLength(10)
    expect(wrapper.find('a').attributes('href')).toBe('/pokedex/1')

    IntersectionObserverStub.instances
      .flatMap(({ elements }) => elements)
      .filter((element) => element.tagName === 'svg')
      .forEach((element) => IntersectionObserverStub.trigger(element))
    await settle()
    expect(wrapper.findAllComponents(PokedexFavoriteCard)).toHaveLength(11)
  })

  it('shows placeholders while loading and tells when there are no favorites', async () => {
    mockApi({ [list(1)]: { body: results(0) } })
    const { wrapper } = await mountApp(FavoritePokemon)
    expect(wrapper.text()).toContain('No favorite pokemon found')

    const { useFavoritePokemonStore } = await import('@/stores/favoritePokemon')
    useFavoritePokemonStore().isLoadingField = true
    await settle()
    expect(wrapper.findAllComponents(PokedexCardSkeleton)).toHaveLength(10)
  })

  it('removes a favorite after a confirmation', async () => {
    const requests = mockApi({
      [list(1)]: [{ body: results(2) }, { body: results(1) }],
      'POST /pokedex/favorite/2': { status: 204 }
    })
    const { router, wrapper } = await mountApp(FavoritePokemon, { route: '/admin/favorite-pokemon' })
    const remove = () => wrapper.findAllComponents(PokedexFavoriteCard)[1].find('a a').trigger('click')

    await remove()
    await clickInModal('Cancel')
    expect(requests).toHaveLength(1)

    await remove()
    document.querySelector<HTMLElement>('.modal-mask > div')!.click()
    await settle()
    expect(document.querySelector('.modal-mask')).toBeNull()

    await remove()
    await clickInModal('Confirm')
    await settle()
    expect(requests.map(({ key }) => key)).toEqual([list(1), 'POST /pokedex/favorite/2', list(1)])
    expect(wrapper.findAllComponents(PokedexFavoriteCard)).toHaveLength(1)
    expect(document.querySelector('.modal-mask')).toBeNull()
    expect(router.currentRoute.value.name).toBe('favoritePokemon')
  })

  it('hides a card without a Pokemon', async () => {
    const { wrapper } = await mountApp(PokedexFavoriteCard, { props: { image: '', number: '', pokemonId: 0 } })
    expect(wrapper.find('a').exists()).toBe(false)
  })
})

describe('UserAdd', () => {
  const values = {
    'Confirm Password': 'secret', Email: 'red@example.test', Name: 'Red', Password: 'secret'
  }

  it('starts empty, adds the user and resets the form', async () => {
    const requests = mockApi({ 'POST /users': { body: createUser(), status: 201 } })
    useUserStore().name = 'Previous user'
    const { wrapper } = await mountApp(UserAdd)
    expect(wrapper.find<HTMLInputElement>('input[placeholder="Name"]').element.value).toBe('')

    await fill(wrapper, values)
    await wrapper.find('input[value="user"]').setValue(true)
    await wrapper.find('input[value="admin"]').setValue(true)
    await submit(wrapper)

    expect(requests[0].body).toEqual({
      email: 'red@example.test', name: 'Red', password: 'secret', role: 'admin'
    })
    expect(wrapper.find<HTMLInputElement>('input[placeholder="Name"]').element.value).toBe('')
    expect(await dismissNotification(wrapper)).toBe('Successfully added user')
  })

  it('shows no message when the server does not return a user', async () => {
    mockApi({ 'POST /users': { status: 204 } })
    const { wrapper } = await mountApp(UserAdd)
    await submit(wrapper)
    expect(wrapper.findComponent(AppNotification).exists()).toBe(false)
  })

  it('shows errors of the server', async () => {
    mockApi({ 'POST /users': { body: { message: 'Email already taken' }, status: 400 } })
    const { wrapper } = await mountApp(UserAdd)
    await fill(wrapper, values)
    await submit(wrapper)
    expect(await dismissNotification(wrapper)).toBe('Email already taken')
  })

  it('sends nothing when the passwords differ', async () => {
    const requests = mockApi({})
    const { wrapper } = await mountApp(UserAdd)
    await fill(wrapper, { ...values, 'Confirm Password': 'other' })
    await submit(wrapper)
    expect(await dismissNotification(wrapper)).toBe('Password must be the same as confirm password')
    expect(requests).toEqual([])
  })

  it('goes back to the users', async () => {
    const { router, wrapper } = await mountApp(UserAdd, { route: '/admin/users/add' })
    await findByText(wrapper, 'button', 'Back').trigger('click')
    await settle()
    expect(router.currentRoute.value.name).toBe('users')
  })
})

describe('ChangePassword', () => {
  const values = { 'Confirm Password': 'secret', Password: 'secret' }

  it('changes the password', async () => {
    const requests = mockApi({ 'PATCH /users/u1': { body: createUser() } })
    useUserStore().id = 'u1'
    const { wrapper } = await mountApp(ChangePassword)
    await fill(wrapper, values)
    await submit(wrapper)
    expect(requests[0].body).toEqual({ password: 'secret' })
    expect(await dismissNotification(wrapper)).toBe('Password changed successfully')
  })

  it('shows no message when the server does not return the user', async () => {
    mockApi({ 'PATCH /users/u1': { status: 204 } })
    useUserStore().id = 'u1'
    const { wrapper } = await mountApp(ChangePassword)
    await submit(wrapper)
    expect(wrapper.findComponent(AppNotification).exists()).toBe(false)
  })

  it('shows errors of the server', async () => {
    mockApi({ 'PATCH /users/u1': { body: { message: 'Password is too short' }, status: 400 } })
    useUserStore().id = 'u1'
    const { wrapper } = await mountApp(ChangePassword)
    await fill(wrapper, values)
    await submit(wrapper)
    expect(await dismissNotification(wrapper)).toBe('Password is too short')
  })

  it('sends nothing when the passwords differ', async () => {
    const requests = mockApi({})
    const { wrapper } = await mountApp(ChangePassword)
    await fill(wrapper, { ...values, 'Confirm Password': 'other' })
    await submit(wrapper)
    expect(await dismissNotification(wrapper)).toBe('Password must be the same as confirm password')
    expect(requests).toEqual([])
  })
})

describe('EditProfile', () => {
  const values = { Email: 'red@example.test', Name: 'Red' }

  it('saves the profile', async () => {
    const requests = mockApi({ 'PATCH /users/u1': { body: createUser() } })
    useUserStore().id = 'u1'
    const { wrapper } = await mountApp(EditProfile)
    await fill(wrapper, values)
    await submit(wrapper)
    expect(requests[0].body).toEqual({ email: 'red@example.test', name: 'Red' })
    expect(await dismissNotification(wrapper)).toBe('Successfully updated user')
  })

  it('shows no message when the server does not return the user', async () => {
    mockApi({ 'PATCH /users/u1': { status: 204 } })
    useUserStore().id = 'u1'
    const { wrapper } = await mountApp(EditProfile)
    await submit(wrapper)
    expect(wrapper.findComponent(AppNotification).exists()).toBe(false)
  })

  it('shows errors of the server', async () => {
    mockApi({ 'PATCH /users/u1': { body: { message: 'Email already taken' }, status: 400 } })
    useUserStore().id = 'u1'
    const { wrapper } = await mountApp(EditProfile)
    await submit(wrapper)
    expect(await dismissNotification(wrapper)).toBe('Email already taken')
  })

  it('goes back to the users', async () => {
    const { router, wrapper } = await mountApp(EditProfile, { route: '/admin/profile' })
    await findByText(wrapper, 'button', 'Back').trigger('click')
    await settle()
    expect(router.currentRoute.value.name).toBe('users')
  })
})

describe('user forms', () => {
  it.each([
    ['UserEdit loads the user of the url', UserEdit, '/admin/users/edit/u2', 'u2'],
    ['Profile loads the current user', Profile, '/admin/profile', 'u1']
  ])('%s', async (_, component, route, id) => {
    signIn('admin')
    mockApi({ [`GET /users/${id}`]: { body: createUser({ id, name: `User ${id}` }) } })
    const { wrapper } = await mountApp(component, { route })
    expect(wrapper.find<HTMLInputElement>('input[placeholder="Name"]').element.value).toBe(`User ${id}`)
    expect(wrapper.findAll('form')).toHaveLength(2)
  })
})

describe('UserList', () => {
  const list = (page: number) => `GET /users/?limit=10&page=${page}`
  const users = [createUser(), createUser({ email: 'red@example.test', id: 'u2', name: 'Red', role: 'admin' })]
  const getRows = (wrapper: Wrapper) => wrapper.findAll('tbody tr')
    .map((row) => row.findAll('td').map((cell) => cell.text()))

  it('is read only for users', async () => {
    signIn('user')
    mockApi({ [list(1)]: { body: { results: users } } })
    const { wrapper } = await mountApp(UserList)
    expect(wrapper.findAll('th').map((column) => column.text())).toEqual(['Name', 'Email', 'Role', 'Email Verified'])
    expect(getRows(wrapper)).toEqual([
      ['Ash', 'ash@example.test', 'User', 'true'], ['Red', 'red@example.test', 'Admin', 'true']
    ])
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('lets admins add and edit users', async () => {
    signIn('admin')
    mockApi({ [list(1)]: { body: { results: users } } })
    const { router, wrapper } = await mountApp(UserList)
    expect(wrapper.findAll('th').at(-1)?.text()).toBe('Actions')

    await findByText(wrapper, 'button', 'Add').trigger('click')
    await settle()
    expect(router.currentRoute.value.name).toBe('usersAdd')

    await wrapper.findAll('tbody tr')[1].find('button').trigger('click')
    await settle()
    expect(router.currentRoute.value.path).toBe('/admin/users/edit/u2')
  })

  it('lets admins delete everyone but themselves', async () => {
    signIn('admin')
    const requests = mockApi({
      'DELETE /users/u2': { status: 204 },
      [list(1)]: [{ body: { results: users } }, { body: { results: users.slice(0, 1) } }]
    })
    const { wrapper } = await mountApp(UserList)
    const [ownRow, otherRow] = wrapper.findAll('tbody tr')
    expect(ownRow.findAll('button')).toHaveLength(1)
    expect(otherRow.findAll('button')).toHaveLength(2)

    const openModal = () => otherRow.findAll('button')[1].trigger('click')
    await openModal()
    expect(document.body.textContent).toContain('delete "red@example.test" account')
    await clickInModal('Cancel')

    await openModal()
    document.querySelector<HTMLElement>('.modal-mask > div')!.click()
    await settle()
    expect(document.querySelector('.modal-mask')).toBeNull()
    expect(requests).toHaveLength(1)

    await openModal()
    await clickInModal('Delete')
    await settle()
    expect(requests.map(({ key }) => key)).toEqual([list(1), 'DELETE /users/u2', list(1)])
    expect(getRows(wrapper).map(([name]) => name)).toEqual(['Ash'])
  })

  it('loads the next page', async () => {
    const results = Array.from({ length: 10 }, (_, index) => createUser({ id: `a${index}` }))
    mockApi({ [list(1)]: { body: { results } }, [list(2)]: { body: { results: [createUser()] } } })
    const { wrapper } = await mountApp(UserList)
    IntersectionObserverStub.trigger(IntersectionObserverStub.instances[0].elements[0])
    await settle()
    expect(getRows(wrapper)).toHaveLength(11)
  })

  it.each([['user', 20], ['admin', 25]])('shows placeholders for %s while loading', async (role, count) => {
    signIn(role)
    mockApi({ [list(1)]: { body: { results: [] } } })
    const { wrapper } = await mountApp(UserList)
    expect(wrapper.text()).toContain('No users found')

    useUserStore().isLoadingField = true
    await settle()
    expect(wrapper.findAllComponents(AppSkeleton)).toHaveLength(count)
  })

  it('accepts users with missing data', async () => {
    signIn('admin')
    mockApi({ [list(1)]: { body: { results: [{ id: undefined, name: 'Ghost' } as Partial<User>] } } })
    // The edit link needs an id, so only the cells before it are checked
    signIn('user')
    const { wrapper } = await mountApp(UserList)
    expect(getRows(wrapper)).toEqual([['Ghost', '', '', '']])
  })
})
