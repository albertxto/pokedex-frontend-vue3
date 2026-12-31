import { ArrowPathIcon, HeartIcon as HeartIconOutline, MoonIcon, SunIcon } from '@heroicons/vue/24/outline'
import { HeartIcon as HeartIconSolid } from '@heroicons/vue/24/solid'
import { describe, expect, it, vi } from 'vitest'
import BoxDecoration from '@/components/headers/BoxDecoration.vue'
import DarkModeButton from '@/components/headers/DarkModeButton.vue'
import DottedDecoration from '@/components/headers/DottedDecoration.vue'
import NavigationButton from '@/components/headers/NavigationButton.vue'
import PokedexFavorite from '@/components/headers/PokedexFavorite.vue'
import PokemonSearchInput from '@/components/headers/PokemonSearchInput.vue'
import UserDropdown from '@/components/headers/UserDropdown.vue'
import { useAuthStore } from '@/stores/auth'
import { useFavoritePokemonStore } from '@/stores/favoritePokemon'
import { usePokemonSearchStore } from '@/stores/pokemonSearch'
import { useSettingStore } from '@/stores/setting'
import { clickInModal, findByText, hasIcon, mockApi, mountApp, settle } from '../helpers'

vi.mock('@/router', () => ({ default: { push: vi.fn() } }))

describe('decorations', () => {
  it('render their background', async () => {
    expect((await mountApp(BoxDecoration)).wrapper.find('div').exists()).toBe(true)
    expect((await mountApp(DottedDecoration)).wrapper.html()).toContain('dotted.png')
  })
})

describe('DarkModeButton', () => {
  it('toggles dark mode', async () => {
    const { wrapper } = await mountApp(DarkModeButton)
    expect(hasIcon(wrapper, SunIcon)).toBe(true)

    await wrapper.trigger('click')
    expect(useSettingStore().darkMode).toBe(true)
    expect(hasIcon(wrapper, MoonIcon)).toBe(true)
  })

  it('can be white', async () => {
    const { wrapper } = await mountApp(DarkModeButton, { props: { forceWhite: true } })
    expect(wrapper.classes()).toContain('text-white')
  })
})

describe('NavigationButton', () => {
  it('links to the given page', async () => {
    const { wrapper } = await mountApp(NavigationButton, {
      props: { forceWhite: true, to: { name: 'pokedex' } }, slots: { default: 'Back' }
    })
    expect(wrapper.text()).toBe('Back')
    expect(wrapper.attributes('href')).toBe('/pokedex')
    expect(wrapper.classes()).toContain('text-white')
  })
})

describe('PokedexFavorite', () => {
  it('adds the Pokemon to the favorites after a confirmation', async () => {
    const requests = mockApi({
      'GET /pokedex/favorite/25': { body: { isFavorite: false } },
      'POST /pokedex/favorite/25': { status: 204 }
    })
    const { wrapper } = await mountApp(PokedexFavorite, { route: '/pokedex/25' })
    expect(hasIcon(wrapper, HeartIconOutline)).toBe(true)

    await wrapper.find('a').trigger('click')
    expect(document.body.textContent).toContain('Are you sure you want to set this Pokémon as your favorite?')
    await clickInModal('Confirm')

    expect(requests.map(({ key }) => key)).toEqual(['GET /pokedex/favorite/25', 'POST /pokedex/favorite/25'])
    expect(hasIcon(wrapper, HeartIconSolid)).toBe(true)
    expect(document.querySelector('.modal-mask')).toBeNull()
  })

  it('can be canceled', async () => {
    const requests = mockApi({ 'GET /pokedex/favorite/25': { body: { isFavorite: true } } })
    const { wrapper } = await mountApp(PokedexFavorite, { route: '/pokedex/25' })

    await wrapper.find('a').trigger('click')
    expect(document.body.textContent).toContain('Are you sure you want to cancel this Pokémon from your favorite?')
    await clickInModal('Cancel')
    expect(document.querySelector('.modal-mask')).toBeNull()

    // A click outside of the modal cancels too
    await wrapper.find('a').trigger('click')
    document.querySelector<HTMLElement>('.modal-mask > div')!.click()
    await settle()
    expect(document.querySelector('.modal-mask')).toBeNull()
    expect(requests).toHaveLength(1)
  })

  it('shows a spinner while loading', async () => {
    mockApi({ 'GET /pokedex/favorite/25': { body: {} } })
    const { wrapper } = await mountApp(PokedexFavorite, { route: '/pokedex/25' })
    useFavoritePokemonStore().isLoadingButton = true
    await settle()
    expect(hasIcon(wrapper, ArrowPathIcon)).toBe(true)
    expect(wrapper.find('a').classes()).toContain('cursor-default')
  })

  it('checks again when another Pokemon is opened', async () => {
    const requests = mockApi({
      'GET /pokedex/favorite/25': { body: {} },
      'GET /pokedex/favorite/26': { body: { isFavorite: true } }
    })
    const { router, wrapper } = await mountApp(PokedexFavorite, { route: '/pokedex/25' })
    await router.push('/pokedex/26')
    await settle()
    expect(requests).toHaveLength(2)
    expect(hasIcon(wrapper, HeartIconSolid)).toBe(true)
  })
})

describe('PokemonSearchInput', () => {
  it('searches by name and keeps the text in the url', async () => {
    const { router, wrapper } = await mountApp(PokemonSearchInput, { route: '/pokedex/search' })
    const store = usePokemonSearchStore()

    await wrapper.find('input').setValue('Chari')
    await settle()

    expect(store.list).toEqual([{ id: 6, name: 'charizard' }])
    expect(router.currentRoute.value.query).toEqual({ name: 'Chari' })
  })

  it.each(['', 'c'])('clears the results for "%s"', async (text) => {
    const { wrapper } = await mountApp(PokemonSearchInput, { route: '/pokedex/search' })
    const store = usePokemonSearchStore()
    store.$patch({ input: 'char', list: [{ id: 4, name: 'charmander' }] })
    await wrapper.find('input').setValue(text)
    expect(store.list).toEqual([])
  })
})

describe('UserDropdown', () => {
  it('opens on a click and closes after choosing', async () => {
    const { wrapper } = await mountApp(UserDropdown)
    const menu = wrapper.find('hr').element.parentElement!
    expect(menu.classList.contains('hidden')).toBe(true)

    await wrapper.find('a').trigger('click')
    expect(menu.classList.contains('block')).toBe(true)
    expect(findByText(wrapper, 'a', 'Profile').attributes('href')).toBe('/admin/profile')

    await findByText(wrapper, 'a', 'Profile').trigger('click')
    expect(menu.classList.contains('hidden')).toBe(true)
  })

  it('signs out', async () => {
    mockApi({ 'POST /auth/logout': { status: 204 } })
    useAuthStore().accessToken = 'token'
    const { wrapper } = await mountApp(UserDropdown)
    await findByText(wrapper, 'a', 'Logout').trigger('click')
    await settle()
    expect(useAuthStore().isAuthenticated).toBe(false)
  })
})
