import type { Swiper } from 'swiper'
import { describe, expect, it, vi } from 'vitest'
import { usePokemon } from '@/composables/pokemon'
import { pokeApiInstance } from '@/plugins/pokeapi'
import { usePokemonStore } from '@/stores/pokemon'
import {
  allowConsoleError, createPokemon, createSpecies, resource, settle, withSetup
} from '../helpers'

const pokeApi = vi.mocked(pokeApiInstance)

describe('getPokemonById', () => {
  it('loads the Pokemon of the current page', async () => {
    pokeApi.getPokemonByName.mockResolvedValue(createPokemon({ name: 'mr-mime' }))
    pokeApi.getPokemonSpeciesByName.mockResolvedValue(createSpecies())
    const { result } = await withSetup(usePokemon, '/pokedex/122')
    result.pokemonFormSelected.value = 10001

    await result.getPokemonById()

    expect(pokeApi.getPokemonByName).toHaveBeenCalledWith(122)
    expect(result.pokemonId.value).toBe('#0122')
    expect(result.pokemonFormSelected.value).toBe(1)
    expect(document.title).toBe('Mr Mime - Pokédex')
  })

  it('does not select a form when there is only one', async () => {
    pokeApi.getPokemonByName.mockResolvedValue(createPokemon())
    pokeApi.getPokemonSpeciesByName.mockResolvedValue(createSpecies({
      varieties: [{ is_default: true, pokemon: resource('bulbasaur') }]
    }))
    const { result } = await withSetup(usePokemon, '/pokedex/1')
    await result.getPokemonById()
    expect(result.pokemonFormSelected.value).toBeNull()
  })

  it.each(['1026', '0', 'pikachu'])('opens the first Pokemon instead of %s', async (id) => {
    const { result, router } = await withSetup(usePokemon, `/pokedex/${id}`)
    await result.getPokemonById()
    await settle()
    expect(router.currentRoute.value.path).toBe('/pokedex/1')
    expect(pokeApi.getPokemonByName).not.toHaveBeenCalled()
  })

  it('does nothing on a page without a Pokemon id', async () => {
    const { result } = await withSetup(usePokemon, '/pokedex')
    await result.getPokemonById()
    expect(pokeApi.getPokemonByName).not.toHaveBeenCalled()
    expect(document.title).toBe('')
  })

  it('logs unexpected errors', async () => {
    const consoleError = allowConsoleError()
    const error = new Error('Failed')
    const { result } = await withSetup(usePokemon, '/pokedex/1')
    vi.spyOn(usePokemonStore(), 'getPokemonById').mockRejectedValue(error)
    await result.getPokemonById()
    expect(consoleError).toHaveBeenCalledWith(error)
  })
})

describe('getPokemonEvolutionChain', () => {
  it('shows the loading state until the evolutions are loaded', async () => {
    pokeApi.getEvolutionChainById.mockResolvedValue({
      chain: { evolution_details: [], evolves_to: [], species: resource('tauros') }
    })
    const { result } = await withSetup(usePokemon)

    const promise = result.getPokemonEvolutionChain()
    expect(result.pokemonIsLoadingEvolution.value).toBe(true)
    await promise

    expect(result.pokemonIsLoadingEvolution.value).toBe(false)
    expect(result.pokemonEvolutions.value).toEqual([])
  })

  it('logs errors and stops loading', async () => {
    const consoleError = allowConsoleError()
    pokeApi.getEvolutionChainById.mockRejectedValue(new Error('Failed'))
    const { result } = await withSetup(usePokemon)
    await result.getPokemonEvolutionChain()
    expect(consoleError).toHaveBeenCalledOnce()
    expect(result.pokemonIsLoadingEvolution.value).toBe(false)
  })
})

describe('getPokemonFormById', () => {
  it('loads the form', async () => {
    pokeApi.getPokemonByName.mockResolvedValue(createPokemon({ name: 'bulbasaur-mega' }))
    const { result } = await withSetup(usePokemon)
    await result.getPokemonFormById(10001)
    expect(result.pokemonName.value).toBe('bulbasaur mega')
  })

  it('logs errors', async () => {
    const consoleError = allowConsoleError()
    pokeApi.getPokemonByName.mockRejectedValue(new Error('Failed'))
    const { result } = await withSetup(usePokemon)
    await result.getPokemonFormById()
    expect(pokeApi.getPokemonByName).toHaveBeenCalledWith(1)
    expect(consoleError).toHaveBeenCalledOnce()
  })
})

it('calculates the base stat percentage from the highest possible stat', async () => {
  const { result: { calculatePokemonBaseStatPercentage } } = await withSetup(usePokemon)
  expect(calculatePokemonBaseStatPercentage(255)).toBe(100)
  expect(calculatePokemonBaseStatPercentage(45)).toBe(17.65)
  expect(calculatePokemonBaseStatPercentage()).toBe(0)
})

it('keeps the Swiper instance in the store', async () => {
  const swiper = {} as Swiper
  const { result } = await withSetup(usePokemon)
  expect(result.pokemonSwiper.value).toBeNull()
  result.pokemonSwiper.value = swiper
  expect(result.pokemonSwiper.value).toBe(swiper)
  expect(usePokemonStore().swiper).toBe(swiper)
})
