import { beforeEach, describe, expect, it } from 'vitest'
import router from '@/router'
import { useAuthStore } from '@/stores/auth'

const signIn = (role: string) => {
  useAuthStore().$patch({ accessToken: 'token', currentUser: { role } })
}

// Source files of the layout and page that are shown
const getFiles = () => router.currentRoute.value.matched.map((record) => {
  const { __file: file = '' } = record.components!.default as { __file?: string }
  return file.replaceAll('\\', '/').split('/src/')[1]
})

beforeEach(async () => {
  await router.push('/')
})

describe('pages', () => {
  it.each([
    ['/', undefined, ['views/index.vue']],
    ['/auth/login', undefined, ['layouts/AuthLayout.vue', 'views/auth/login/index.vue']],
    ['/auth/register', undefined, ['layouts/AuthLayout.vue', 'views/auth/register/index.vue']],
    ['/pokedex', undefined, ['views/pokedex/index.vue']],
    ['/pokedex/search', undefined, ['views/pokedex/search.vue']],
    ['/pokedex/25', undefined, ['views/pokedex/_id.vue']],
    ['/admin/dashboard', 'user', ['layouts/AdminLayout.vue', 'views/admin/dashboard/index.vue']],
    ['/admin/favorite-pokemon', 'user', ['layouts/AdminLayout.vue', 'views/admin/favoritePokemon/index.vue']],
    ['/admin/profile', 'user', ['layouts/AdminLayout.vue', 'views/admin/profile/index.vue']],
    ['/admin/users', 'user', ['layouts/AdminLayout.vue', 'views/admin/users/index.vue']],
    ['/admin/users/add', 'admin', ['layouts/AdminLayout.vue', 'views/admin/users/add.vue']],
    ['/admin/users/edit/u1', 'admin', ['layouts/AdminLayout.vue', 'views/admin/users/edit.vue']]
  ])('%s shows its page', async (path, role, files) => {
    if (role) signIn(role)
    await router.push(path)

    expect(router.currentRoute.value.path).toBe(path)
    expect(getFiles()).toEqual(files)
  }, 20000)
})

describe('redirects', () => {
  it.each([
    ['guests to login', undefined, '/admin/dashboard', '/auth/login'],
    ['guests on admin only pages to login', undefined, '/admin/users/add', '/auth/login'],
    ['users on admin only pages to the dashboard', 'user', '/admin/users/add', '/admin/dashboard'],
    ['signed in users on guest pages to the dashboard', 'user', '/auth/login', '/admin/dashboard'],
    ['/admin to the dashboard', 'user', '/admin', '/admin/dashboard'],
    ['/auth to login', undefined, '/auth', '/auth/login']
  ])('sends %s', async (_, role, from, to) => {
    if (role) signIn(role)
    await router.push(from)
    expect(router.currentRoute.value.path).toBe(to)
  })

  it('sends unknown pages to home', async () => {
    await router.push('/pokedex')
    await router.push('/unknown/page')
    expect(router.currentRoute.value.name).toBe('home')
  })
})
