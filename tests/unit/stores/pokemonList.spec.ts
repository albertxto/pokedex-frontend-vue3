import { describe, expect, it, vi } from 'vitest'
import { pokeApiInstance } from '@/plugins/pokeapi'
import { usePokemonListStore } from '@/stores/pokemonList'
import { resource } from '../helpers'

const getPokemonsList = vi.mocked(pokeApiInstance.getPokemonsList)

const createResults = (length: number, start = 1) => ({
  results: Array.from({ length }, (_, index) => resource(`pokemon-${start + index}`, 'pokemon', start + index))
})

describe('getPokemonList', () => {
  it('replaces the list with the first page', async () => {
    getPokemonsList.mockResolvedValue(createResults(1, 25))
    const store = usePokemonListStore()
    store.$patch({ isLoadingField: false, list: [{ id: 1, image: '', name: '', number: '' }], offset: 200 })

    const promise = store.getPokemonList()
    expect(store).toMatchObject({ isLoadingButton: true, isLoadingField: true, list: [] })
    await promise

    expect(getPokemonsList).toHaveBeenCalledWith({ limit: 200, offset: 0 })
    expect(store).toMatchObject({
      isLoadingButton: false,
      isLoadingField: false,
      isLoadMore: false,
      list: [{ id: 25, image: 'https://images.test/25.png', name: 'pokemon-25', number: '#0025' }],
      offset: 0
    })
  })

  it('adds the next page to the list', async () => {
    getPokemonsList
      .mockResolvedValueOnce(createResults(200))
      .mockResolvedValueOnce(createResults(200, 201))
    const store = usePokemonListStore()

    await store.getPokemonList()
    const promise = store.getPokemonList(true)
    expect(store).toMatchObject({ isLoadingButton: true, isLoadingField: false })
    await promise

    expect(getPokemonsList).toHaveBeenLastCalledWith({ limit: 200, offset: 200 })
    expect(store).toMatchObject({ isLoadMore: true, offset: 400 })
    expect(store.list.map(({ id }) => id)).toEqual(Array.from({ length: 400 }, (_, index) => index + 1))
  })

  it('leaves out Pokemon after the last supported one', async () => {
    getPokemonsList.mockResolvedValue(createResults(200, 1001))
    const store = usePokemonListStore()
    store.offset = 1000

    await store.getPokemonList(true)

    expect(store.list).toHaveLength(25)
    expect(store.list.at(-1)?.id).toBe(1025)
    expect(store.isLoadMore).toBe(false)
  })

  it('stops loading when the request fails', async () => {
    getPokemonsList.mockRejectedValue(new Error('Failed'))
    const store = usePokemonListStore()
    await expect(store.getPokemonList()).rejects.toThrow('Failed')
    expect(store).toMatchObject({ isLoadingButton: false, isLoadingField: false })
  })
})
