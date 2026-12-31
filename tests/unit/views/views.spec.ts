import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App.vue'
import AdminLayout from '@/layouts/AdminLayout.vue'
import AuthLayout from '@/layouts/AuthLayout.vue'
import { pokeApiInstance } from '@/plugins/pokeapi'
import AdminDashboard from '@/views/admin/dashboard/index.vue'
import AdminFavoritePokemon from '@/views/admin/favoritePokemon/index.vue'
import AdminProfile from '@/views/admin/profile/index.vue'
import AdminUsersAdd from '@/views/admin/users/add.vue'
import AdminUsersEdit from '@/views/admin/users/edit.vue'
import AdminUsers from '@/views/admin/users/index.vue'
import AuthLogin from '@/views/auth/login/index.vue'
import AuthRegister from '@/views/auth/register/index.vue'
import Home from '@/views/index.vue'
import PokedexInfo from '@/views/pokedex/_id.vue'
import Pokedex from '@/views/pokedex/index.vue'
import PokedexSearch from '@/views/pokedex/search.vue'
import { createPokemon, createSpecies, createUser, mockApi, mountApp } from '../helpers'

// Swiper needs a real layout and has its own tests
vi.mock('@/components/pokedex/info/PokedexSwiper.vue', () => ({
  __esModule: true, default: { render: () => null }
}))

beforeEach(() => {
  mockApi({
    'GET /pokedex/list/?limit=10&page=1': { body: { results: [] } },
    'GET /pokedex/list/count': { body: {} },
    'GET /users/': { body: createUser() },
    'GET /users/?limit=10&page=1': { body: { results: [] } },
    'GET /users/count': { body: {} },
    'GET /users/u1': { body: createUser() }
  })
  vi.mocked(pokeApiInstance).getPokemonByName.mockResolvedValue(createPokemon())
  vi.mocked(pokeApiInstance).getPokemonSpeciesByName.mockResolvedValue(createSpecies())
  vi.mocked(pokeApiInstance).getPokemonsList.mockResolvedValue({ results: [] })
})

describe('views', () => {
  it.each([
    ['/', Home, 'What Pokémon are you looking for?', 'Pokédex'],
    ['/admin/dashboard', AdminDashboard, 'FAVORITES', ''],
    ['/admin/favorite-pokemon', AdminFavoritePokemon, 'No favorite pokemon found', ''],
    ['/admin/profile', AdminProfile, 'Edit Profile', ''],
    ['/admin/users', AdminUsers, 'User List', ''],
    ['/admin/users/add', AdminUsersAdd, 'Add User', ''],
    ['/admin/users/edit/u1', AdminUsersEdit, 'Change Password', ''],
    ['/auth/login', AuthLogin, 'Sign in with credentials', ''],
    ['/auth/register', AuthRegister, 'Sign up with credentials', ''],
    ['/pokedex', Pokedex, 'Pokédex', 'Pokédex List'],
    ['/pokedex/1', PokedexInfo, 'bulbasaur', 'Bulbasaur - Pokédex'],
    ['/pokedex/search', PokedexSearch, '', 'Pokédex Search']
  ])('%s shows its page and title', async (route, component, text, title) => {
    const { wrapper } = await mountApp(component, { route })
    expect(wrapper.text()).toContain(text)
    expect(document.title).toBe(title)
  })
})

describe('layouts', () => {
  it.each([
    ['AdminLayout', AdminLayout, 'Admin Layout Pages'],
    ['AuthLayout', AuthLayout, 'Created by'],
    ['App', App, '']
  ])('%s shows the current page', async (_, component, text) => {
    const { wrapper } = await mountApp(component)
    expect(wrapper.text()).toContain(text)
    expect(wrapper.findComponent({ name: 'RouterView' }).exists()).toBe(true)
  })
})
