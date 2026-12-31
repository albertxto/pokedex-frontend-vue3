import { describe, expect, it } from 'vitest'
import { useFavoritePokemonStore } from '@/stores/favoritePokemon'
import { mockApi } from '../helpers'

const createResults = (length: number, start = 1) => ({
  results: Array.from({ length }, (_, index) => ({ pokemon: start + index }))
})

describe('getFavoritePokemonList', () => {
  it('replaces the list with the first page', async () => {
    mockApi({ 'GET /pokedex/list/?limit=10&page=1': { body: createResults(1, 25) } })
    const store = useFavoritePokemonStore()
    store.$patch({ list: [{ id: 1, image: '', number: '' }], page: 3 })

    const promise = store.getFavoritePokemonList()
    expect(store).toMatchObject({ isLoadingButton: true, isLoadingField: true, list: [] })
    await promise

    expect(store).toMatchObject({
      isLoadingButton: false,
      isLoadingField: false,
      isLoadMore: false,
      list: [{ id: 25, image: 'https://images.test/25.png', number: '#0025' }],
      page: 1
    })
  })

  it('adds the next page to the list', async () => {
    mockApi({
      'GET /pokedex/list/?limit=10&page=1': { body: createResults(10) },
      'GET /pokedex/list/?limit=10&page=2': { body: createResults(2, 11) }
    })
    const store = useFavoritePokemonStore()

    await store.getFavoritePokemonList()
    expect(store.isLoadMore).toBe(true)

    const promise = store.getFavoritePokemonList(true)
    expect(store.isLoadingField).toBe(false)
    await promise

    expect(store.list.map(({ id }) => id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    expect(store.isLoadMore).toBe(false)
  })

  it('stops loading when the request fails', async () => {
    const store = useFavoritePokemonStore()
    await expect(store.getFavoritePokemonList()).rejects.toThrow()
    expect(store).toMatchObject({ isLoadingButton: false, isLoadingField: false })
  })
})

describe('getFavoritePokemonListCount', () => {
  it.each([[{ totalResults: 7 }, 7], [{}, 0]])('reads the count from %o', async (body, count) => {
    mockApi({ 'GET /pokedex/list/count': { body } })
    const store = useFavoritePokemonStore()
    await store.getFavoritePokemonListCount()
    expect(store.listCount).toBe(count)
  })
})

describe('getIsFavoritePokemon', () => {
  it.each([[{ isFavorite: true }, true], [{ isFavorite: false }, false], [undefined, false]])('reads %o as %s', async (body, isFavorite) => {
    mockApi({ 'GET /pokedex/favorite/25': { body } })
    const store = useFavoritePokemonStore()

    const promise = store.getIsFavoritePokemon(25)
    expect(store.isLoadingButton).toBe(true)
    await promise

    expect(store).toMatchObject({ isFavorite, isLoadingButton: false })
  })

  it('is not a favorite when the request fails', async () => {
    const store = useFavoritePokemonStore()
    store.isFavorite = true
    await expect(store.getIsFavoritePokemon()).rejects.toThrow()
    expect(store).toMatchObject({ isFavorite: false, isLoadingButton: false })
  })
})

describe('setIsFavoritePokemon', () => {
  it.each([true, false])('toggles a favorite that is %s', async (isFavorite) => {
    mockApi({ 'POST /pokedex/favorite/25': { status: 204 } })
    const store = useFavoritePokemonStore()
    store.isFavorite = isFavorite

    const promise = store.setIsFavoritePokemon(25)
    expect(store.isLoadingButton).toBe(true)
    await promise

    expect(store).toMatchObject({ isFavorite: !isFavorite, isLoadingButton: false })
  })

  it('keeps the current value when the request fails', async () => {
    const store = useFavoritePokemonStore()
    store.isFavorite = true
    await expect(store.setIsFavoritePokemon()).rejects.toThrow()
    expect(store).toMatchObject({ isFavorite: true, isLoadingButton: false })
  })
})
