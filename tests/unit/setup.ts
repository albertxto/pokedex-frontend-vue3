import { config, enableAutoUnmount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, expect, vi } from 'vitest'
import { IntersectionObserverStub, mockApi } from './helpers'

// No unit test may reach PokeAPI
vi.mock('pokeapi-js-wrapper', () => ({
  Pokedex: class {
    getEvolutionChainById = vi.fn()
    getPokemonByName = vi.fn()
    getPokemonSpeciesByName = vi.fn()
    getPokemonsList = vi.fn()
    constructor (readonly config: unknown) {}
  }
}))

enableAutoUnmount(afterEach)

let consoleMessages: unknown[] = []

beforeEach(() => {
  consoleMessages = []
  vi.spyOn(console, 'error').mockImplementation((message) => { consoleMessages.push(message) })
  vi.spyOn(console, 'warn').mockImplementation((message) => { consoleMessages.push(message) })

  setActivePinia(createPinia())
  localStorage.clear()
  document.body.innerHTML = ''
  document.documentElement.className = ''
  document.title = ''
  IntersectionObserverStub.instances = []

  // Not implemented by jsdom
  vi.stubGlobal('IntersectionObserver', IntersectionObserverStub)
  // No unit test may reach the backend, tests that need a response call mockApi again
  mockApi({})
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

// Vue warnings and unexpected errors must not go unnoticed
afterEach(() => {
  expect(consoleMessages).toEqual([])
})

// Render transitions right away, so closed modals leave the DOM
config.global.stubs = { transition: true }
