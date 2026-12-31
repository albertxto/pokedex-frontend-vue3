import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { getActivePinia } from 'pinia'
import { vi } from 'vitest'
import { defineComponent, h, type Component, type FunctionalComponent } from 'vue'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import AppButton from '@/components/shared/AppButton.vue'
import AppCard from '@/components/shared/AppCard.vue'
import AppCheckbox from '@/components/shared/AppCheckbox.vue'
import AppInput from '@/components/shared/AppInput.vue'
import AppModal from '@/components/shared/AppModal.vue'
import AppNotification from '@/components/shared/AppNotification.vue'
import AppRadio from '@/components/shared/AppRadio.vue'
import AppSelect from '@/components/shared/AppSelect.vue'
import AppSkeleton from '@/components/shared/AppSkeleton.vue'
import AppTable from '@/components/shared/AppTable.vue'
import AppTabs from '@/components/shared/AppTabs.vue'
import AppTd from '@/components/shared/AppTd.vue'
import type { User } from '@/types/api'
import type { PokemonResponse, PokemonSpeciesResponse } from '@/types/pokeapi'

export class IntersectionObserverStub {
  static instances: IntersectionObserverStub[] = []
  elements: Element[] = []

  constructor (private readonly onIntersect: (entries: { isIntersecting: boolean, target: Element }[]) => void) {
    IntersectionObserverStub.instances.push(this)
  }

  observe (element: Element) { this.elements.push(element) }
  unobserve (element: Element) { this.elements = this.elements.filter((item) => item !== element) }
  disconnect () { this.elements = [] }

  static trigger (target: Element, isIntersecting = true) {
    IntersectionObserverStub.instances
      .filter(({ elements }) => elements.includes(target))
      .forEach(({ onIntersect }) => onIntersect([{ isIntersecting, target }]))
  }
}

const Page = defineComponent({ render: () => h('div') })

// Same names and paths as the real routes, without loading the real pages
export const createTestRouter = () => createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', name: 'home', component: Page },
    { path: '/admin/dashboard', name: 'dashboard', component: Page },
    { path: '/admin/favorite-pokemon', name: 'favoritePokemon', component: Page },
    { path: '/admin/profile', name: 'profile', component: Page },
    { path: '/admin/users', name: 'users', component: Page },
    { path: '/admin/users/add', name: 'usersAdd', component: Page },
    { path: '/admin/users/edit/:id', name: 'usersEdit', component: Page },
    { path: '/auth/login', name: 'login', component: Page },
    { path: '/auth/register', name: 'register', component: Page },
    { path: '/pokedex', name: 'pokedex', component: Page },
    { path: '/pokedex/search', name: 'pokedexSearch', component: Page },
    { path: '/pokedex/:id', name: 'pokedexInfo', component: Page }
  ]
})

// Wait until nested async components are loaded and rendered
export const settle = async () => {
  for (let i = 0; i < 5; i++) {
    await vi.dynamicImportSettled()
    await flushPromises()
  }
}

interface MountOptions {
  attachTo?: HTMLElement
  props?: Record<string, unknown>
  route?: string
  slots?: Record<string, string | (() => unknown)>
}

export const mountApp = async (
  component: Component, { route = '/', ...options }: MountOptions = {}
): Promise<{ router: Router, wrapper: VueWrapper }> => {
  const router = createTestRouter()
  await router.push(route)

  const wrapper = mount(component, {
    ...options,
    global: {
      plugins: [getActivePinia()!, router],
      components: {
        AppButton,
        AppCard,
        AppCheckbox,
        AppInput,
        AppModal,
        AppNotification,
        AppRadio,
        AppSelect,
        AppSkeleton,
        AppTable,
        AppTabs,
        AppTd
      }
    }
  }) as VueWrapper
  await settle()

  return { router, wrapper }
}

// Run a composable inside a component, so it can use the router
export const withSetup = async <T>(composable: () => T, route = '/') => {
  let result!: T
  const { router } = await mountApp(defineComponent({
    setup () {
      result = composable()
      return () => h('div')
    }
  }), { route })
  return { result, router }
}

export const findByText = (wrapper: VueWrapper, selector: string, text: string) => {
  const element = wrapper.findAll(selector).find((item) => item.text() === text)
  if (!element) throw new Error(`No ${selector} with text "${text}"`)
  return element
}

// Modals are teleported to the body, outside of the wrapper
export const clickInModal = async (text: string) => {
  const button = [...document.querySelectorAll<HTMLButtonElement>('.modal-mask button')]
    .find((item) => item.textContent?.trim() === text)
  if (!button) throw new Error(`No modal button with text "${text}"`)
  button.click()
  await flushPromises()
}

interface MockResponse {
  body?: unknown
  status?: number
}

export interface RecordedRequest {
  authorization?: string
  body?: unknown
  contentType?: string
  key: string
}

// Fake the backend. Keys look like "GET /users/count", a list of responses is used up in order and
// its last response repeats. Requests that are not listed fail like a network error.
export const mockApi = (responses: Record<string, MockResponse | MockResponse[]>) => {
  const requests: RecordedRequest[] = []
  const queues = new Map(Object.entries(responses).map(([key, value]) => [key, [value].flat()]))

  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const headers = init.headers as Record<string, string>
    const key = `${init.method} ${url.replace(import.meta.env.VITE_API_BASE_URL, '/')}`
    requests.push({
      authorization: headers.Authorization,
      body: init.body === undefined ? undefined : JSON.parse(init.body as string),
      contentType: headers['Content-Type'],
      key
    })

    const queue = queues.get(key)
    if (!queue) throw new TypeError(`Failed to fetch ${key}`)
    const { body, status = 200 } = queue.length > 1 ? queue.shift()! : queue[0]
    const text = typeof body === 'string' ? body : JSON.stringify(body)
    return new Response(text ?? null, { status })
  })

  return requests
}

// Allow and record console.error, any other console error fails the test (see setup.ts)
export const allowConsoleError = () => vi.spyOn(console, 'error').mockImplementation(() => {})

export const createUser = (user: Partial<User> = {}): User => ({
  email: 'ash@example.test', id: 'u1', isEmailVerified: true, name: 'Ash', role: 'user', ...user
})

export const createToken = (payload: Record<string, string> = {}) => {
  const encoded = btoa(JSON.stringify({
    email: 'ash@example.test', name: 'Ash', role: 'admin', sub: 'u1', ...payload
  }))
  return `header.${encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}.signature`
}

export const resource = (name: string, path = 'pokemon', id = 1) => ({
  name, url: `https://pokeapi.test/api/v2/${path}/${id}/`
})

export const createPokemon = (pokemon: Partial<PokemonResponse> = {}): PokemonResponse => ({
  base_experience: 64,
  height: 7,
  name: 'bulbasaur',
  stats: [{ base_stat: 45, stat: resource('hp', 'stat') }],
  types: [{ type: resource('grass', 'type') }, { type: resource('poison', 'type') }],
  weight: 69,
  ...pokemon
})

export const createSpecies = (
  species: Partial<PokemonSpeciesResponse> = {}
): PokemonSpeciesResponse => ({
  base_happiness: 50,
  egg_groups: [resource('monster', 'egg-group'), resource('plant', 'egg-group')],
  evolution_chain: { url: 'https://pokeapi.test/api/v2/evolution-chain/1/' },
  flavor_text_entries: [
    { flavor_text: 'Texte', language: resource('fr'), version: resource('sword') },
    { flavor_text: 'Too old', language: resource('en'), version: resource('red') },
    { flavor_text: 'A strange seed.', language: resource('en'), version: resource('sword') }
  ],
  gender_rate: 1,
  genera: [
    { genus: 'Pokémon Graine', language: resource('fr') },
    { genus: 'Seed Pokémon', language: resource('en') }
  ],
  varieties: [
    { is_default: true, pokemon: resource('bulbasaur') },
    { is_default: false, pokemon: resource('bulbasaur-mega', 'pokemon', 10001) }
  ],
  ...species
})

// findComponent cannot tell Heroicons apart, because every icon is a function with the same name
export const hasIcon = (wrapper: VueWrapper, icon: FunctionalComponent) => {
  const getShape = (item: VueWrapper) => item.findAll('path').map((path) => path.attributes('d'))
  return getShape(wrapper).includes(getShape(mount(icon) as VueWrapper)[0])
}
