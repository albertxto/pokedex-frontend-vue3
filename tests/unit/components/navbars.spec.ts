import { describe, expect, it, vi } from 'vitest'
import DarkModeButton from '@/components/headers/DarkModeButton.vue'
import PokedexFavorite from '@/components/headers/PokedexFavorite.vue'
import AdminNavbar from '@/components/navbars/AdminNavbar.vue'
import AuthNavbar from '@/components/navbars/AuthNavbar.vue'
import HomeNavbar from '@/components/navbars/HomeNavbar.vue'
import PokedexListNavbar from '@/components/navbars/PokedexListNavbar.vue'
import PokedexNavbar from '@/components/navbars/PokedexNavbar.vue'
import PokedexSearchNavbar from '@/components/navbars/PokedexSearchNavbar.vue'
import PokemonFormSelect from '@/components/pokedex/info/PokemonFormSelect.vue'
import AdminSidebar from '@/components/sidebar/AdminSidebar.vue'
import { useAuthStore } from '@/stores/auth'
import { usePokemonStore } from '@/stores/pokemon'
import { usePokemonSearchStore } from '@/stores/pokemonSearch'
import { createSpecies, findByText, mockApi, mountApp, settle } from '../helpers'

const getLinks = (wrapper: Awaited<ReturnType<typeof mountApp>>['wrapper']) => wrapper
  .findAll('a').map((link) => link.attributes('href')).filter((href) => href?.startsWith('/'))

const scrollTo = async (scrollY: number) => {
  vi.stubGlobal('scrollY', scrollY)
  window.dispatchEvent(new Event('scroll'))
  await settle()
}

describe('simple navbars', () => {
  it.each([
    ['AdminNavbar', AdminNavbar, ['/admin/profile']],
    ['AuthNavbar', AuthNavbar, ['/']],
    ['HomeNavbar', HomeNavbar, []]
  ])('%s shows its links and the dark mode button', async (_, component, links) => {
    const { wrapper } = await mountApp(component)
    expect(getLinks(wrapper)).toEqual(links)
    expect(wrapper.findComponent(DarkModeButton).exists()).toBe(true)
  })
})

describe('Pokedex navbars', () => {
  it('PokedexListNavbar links to home, the last search and the dashboard', async () => {
    usePokemonSearchStore().input = 'char'
    const { wrapper } = await mountApp(PokedexListNavbar)
    expect(getLinks(wrapper)).toEqual(['/', '/pokedex/search?name=char', '/admin/dashboard'])
  })

  it('PokedexSearchNavbar goes back in the history', async () => {
    const back = vi.spyOn(window.history, 'back').mockImplementation(() => {})
    const { wrapper } = await mountApp(PokedexSearchNavbar, { route: '/pokedex/search' })
    expect(wrapper.find('input[type="search"]').exists()).toBe(true)
    await wrapper.find('a').trigger('click')
    expect(back).toHaveBeenCalledOnce()
  })

  it.each([
    ['PokedexListNavbar', PokedexListNavbar],
    ['PokedexNavbar', PokedexNavbar],
    ['PokedexSearchNavbar', PokedexSearchNavbar]
  ])('%s follows the scroll position until it is unmounted', async (_, component) => {
    const removeEventListener = vi.spyOn(window, 'removeEventListener')
    const { wrapper } = await mountApp(component)
    const navbar = wrapper.find('nav')
    expect(navbar.classes()).toContain('bg-transparent')

    await scrollTo(100)
    expect(navbar.classes()).toContain('shadow-xl')

    wrapper.unmount()
    expect(removeEventListener).toHaveBeenCalledWith('scroll', expect.any(Function))
  })
})

describe('PokedexNavbar', () => {
  it('hides the favorite button from guests and the form select without forms', async () => {
    const { wrapper } = await mountApp(PokedexNavbar, { route: '/pokedex/1' })
    expect(wrapper.findComponent(PokedexFavorite).exists()).toBe(false)
    expect(wrapper.findComponent(PokemonFormSelect).exists()).toBe(false)
  })

  it('shows them for signed in users and Pokemon with several forms', async () => {
    mockApi({ 'GET /pokedex/favorite/1': { body: {} } })
    useAuthStore().accessToken = 'token'
    usePokemonStore().setPokemonSpecies(createSpecies())
    const { wrapper } = await mountApp(PokedexNavbar, { route: '/pokedex/1' })
    expect(wrapper.findComponent(PokedexFavorite).exists()).toBe(true)
    expect(wrapper.findComponent(PokemonFormSelect).exists()).toBe(true)
  })

  it('has white icons until the page is scrolled', async () => {
    const { wrapper } = await mountApp(PokedexNavbar, { route: '/pokedex/1' })
    expect(wrapper.findComponent(DarkModeButton).classes()).toContain('text-white')
    await scrollTo(100)
    expect(wrapper.findComponent(DarkModeButton).classes()).not.toContain('text-white')
  })
})

describe('AdminSidebar', () => {
  it('highlights the current page', async () => {
    const { router, wrapper } = await mountApp(AdminSidebar, { route: '/admin/dashboard' })
    const getActive = () => ['Dashboard', 'Favorite Pokémon', 'Users']
      .filter((text) => findByText(wrapper, 'a a', text).classes().includes('text-emerald-500'))

    expect(getActive()).toEqual(['Dashboard'])

    await findByText(wrapper, 'a a', 'Users').trigger('click')
    await settle()
    expect(router.currentRoute.value.name).toBe('users')
    expect(getActive()).toEqual(['Users'])

    await router.push('/admin/favorite-pokemon')
    expect(getActive()).toEqual(['Favorite Pokémon'])
  })

  it('opens and closes the menu on small screens', async () => {
    const { wrapper } = await mountApp(AdminSidebar)
    const menu = findByText(wrapper, 'h6', 'Admin Layout Pages').element.parentElement!
    const [open, close] = wrapper.findAll('button')
    expect(menu.classList.contains('hidden')).toBe(true)

    await open.trigger('click')
    expect(menu.classList.contains('hidden')).toBe(false)

    await close.trigger('click')
    expect(menu.classList.contains('hidden')).toBe(true)
  })
})
