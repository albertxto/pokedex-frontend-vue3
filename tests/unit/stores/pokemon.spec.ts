import type { Swiper } from 'swiper'
import { describe, expect, it, vi } from 'vitest'
import { isReactive } from 'vue'
import { pokeApiInstance } from '@/plugins/pokeapi'
import { usePokemonStore } from '@/stores/pokemon'
import type { EvolutionChainLink } from '@/types/pokeapi'
import { allowConsoleError, createPokemon, createSpecies, resource } from '../helpers'

const pokeApi = vi.mocked(pokeApiInstance)

describe('getters', () => {
  it.each([
    [0, '100%', '0%'],
    [1, '87.5%', '12.5%'],
    [2, '75%', '25%'],
    [4, '50%', '50%'],
    [6, '25%', '75%'],
    [7, '12.5%', '87.5%'],
    [8, '0%', '100%']
  ])('gender rate %i is %s male and %s female', (genderRate, male, female) => {
    const store = usePokemonStore()
    store.genderRate = genderRate
    expect(store.genders).toEqual([
      { label: 'MALE', value: male }, { label: 'FEMALE', value: female }
    ])
  })

  it('is genderless for gender rate -1', () => {
    expect(usePokemonStore().genders).toBe('Genderless')
  })

  it('formats the Pokemon data', () => {
    const store = usePokemonStore()
    store.setPokemon(createPokemon())
    store.setPokemonSpecies(createSpecies())

    expect(store.eggGroupsText).toBe('monster, plant')
    expect(store.heightText).toBe('70 cm')
    expect(store.weightText).toBe('6.9 kg')
    expect(store.varietiesCount).toBe(1)
    expect(store.varietyOptions).toEqual([
      { label: 'bulbasaur', value: 1 }, { label: 'bulbasaur mega', value: 10001 }
    ])
  })
})

describe('getPokemonById', () => {
  it('loads the Pokemon and its species', async () => {
    pokeApi.getPokemonByName.mockResolvedValue(createPokemon({ name: 'mr-mime' }))
    pokeApi.getPokemonSpeciesByName.mockResolvedValue(createSpecies())
    const store = usePokemonStore()
    expect(store.isLoading).toBe(true)

    await store.getPokemonById(122)

    expect(pokeApi.getPokemonByName).toHaveBeenCalledWith(122)
    expect(pokeApi.getPokemonSpeciesByName).toHaveBeenCalledWith(122)
    expect(store).toMatchObject({
      about: 'A strange seed.',
      baseExperience: 64,
      baseHappiness: 50,
      baseStats: [{ label: 'hp', value: 45 }],
      eggGroups: ['monster', 'plant'],
      evolutionChainId: 1,
      genderRate: 1,
      genus: 'Seed Pokémon',
      height: 7,
      isLoading: false,
      name: 'mr mime',
      types: ['grass', 'poison'],
      varieties: [
        { id: 1, image: 'https://images.test/1.png', isDefault: true, name: 'bulbasaur' },
        { id: 10001, image: 'https://images.test/10001.png', isDefault: false, name: 'bulbasaur mega' }
      ],
      weight: 69
    })
  })

  it('logs the error and stops loading when a request fails', async () => {
    const consoleError = allowConsoleError()
    const error = new Error('Not found')
    pokeApi.getPokemonByName.mockRejectedValue(error)
    const store = usePokemonStore()

    await store.getPokemonById(1)

    expect(consoleError).toHaveBeenCalledWith(error)
    expect(store).toMatchObject({ isLoading: false, name: '' })
  })
})

describe('setPokemonSpecies', () => {
  it('clears the texts of the previous Pokemon when there is no English one', () => {
    const store = usePokemonStore()
    store.setPokemonSpecies(createSpecies())
    store.setPokemonSpecies(createSpecies({ flavor_text_entries: [], genera: [] }))
    expect(store).toMatchObject({ about: '', genus: '' })
  })
})

describe('getPokemonFormById', () => {
  it('changes the Pokemon but keeps the species', async () => {
    pokeApi.getPokemonByName.mockResolvedValue(createPokemon({ name: 'bulbasaur-mega', weight: 100 }))
    const store = usePokemonStore()
    store.setPokemonSpecies(createSpecies())

    await store.getPokemonFormById(10001)

    expect(pokeApi.getPokemonByName).toHaveBeenCalledWith(10001)
    expect(store).toMatchObject({ genus: 'Seed Pokémon', name: 'bulbasaur mega', weight: 100 })
  })
})

describe('getPokemonEvolutionChain', () => {
  const createLink = (
    name: string, id: number, evolvesTo: EvolutionChainLink[] = []
  ): EvolutionChainLink => ({
    evolution_details: [],
    evolves_to: evolvesTo,
    species: resource(name, 'pokemon-species', id)
  })

  it('flattens every branch of the chain', async () => {
    pokeApi.getEvolutionChainById.mockResolvedValue({
      chain: createLink('oddish', 43, [
        createLink('gloom', 44, [createLink('vileplume', 45), createLink('bellossom', 182)])
      ])
    })
    const store = usePokemonStore()
    store.evolutionChainId = 18

    await store.getPokemonEvolutionChain()
    // The previous evolutions are replaced
    await store.getPokemonEvolutionChain()

    expect(pokeApi.getEvolutionChainById).toHaveBeenCalledWith(18)
    expect(store.evolutions.map(({ fromName, toName }) => [fromName, toName])).toEqual([
      ['oddish', 'gloom'], ['gloom', 'vileplume'], ['gloom', 'bellossom']
    ])
    expect(store.evolutions[0]).toEqual({
      detail: '',
      fromId: 43,
      fromImage: 'https://images.test/43.png',
      fromName: 'oddish',
      toId: 44,
      toImage: 'https://images.test/44.png',
      toName: 'gloom'
    })
  })
})

describe('setSwiper', () => {
  it('keeps the Swiper instance out of the reactivity system', () => {
    const swiper = { slideTo: vi.fn() } as unknown as Swiper
    const store = usePokemonStore()
    store.setSwiper(swiper)
    expect(store.swiper).toBe(swiper)
    expect(isReactive(store.swiper)).toBe(false)
  })
})
