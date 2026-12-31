import { describe, expect, it } from 'vitest'
import { useFavoritePokemon } from '@/composables/favoritePokemon'
import { allowConsoleError, mockApi, withSetup } from '../helpers'

describe('lists', () => {
  it('loads the favorites and their count', async () => {
    mockApi({
      'GET /pokedex/list/?limit=10&page=1': { body: { results: [{ pokemon: 25 }] } },
      'GET /pokedex/list/count': { body: { totalResults: 7 } }
    })
    const { result } = await withSetup(useFavoritePokemon)

    await result.getFavoritePokemonList()
    await result.getFavoritePokemonListCount()

    expect(result.favoritePokemonList.value.map(({ id }) => id)).toEqual([25])
    expect(result.favoritePokemonListCount.value).toBe(7)
  })

  it.each(['getFavoritePokemonList', 'getFavoritePokemonListCount'] as const)('%s logs errors', async (method) => {
    const consoleError = allowConsoleError()
    const { result } = await withSetup(useFavoritePokemon)
    await result[method]()
    expect(consoleError).toHaveBeenCalledOnce()
  })
})

describe('favorite', () => {
  it('reads and changes the Pokemon of the current page', async () => {
    const requests = mockApi({
      'GET /pokedex/favorite/25': { body: { isFavorite: true } },
      'POST /pokedex/favorite/25': { status: 204 }
    })
    const { result } = await withSetup(useFavoritePokemon, '/pokedex/25')

    await result.getIsFavoritePokemon()
    expect(result.isFavorite.value).toBe(true)

    await result.setIsFavoritePokemon()
    expect(result.isFavorite.value).toBe(false)
    expect(requests).toHaveLength(2)
  })

  it('changes the given Pokemon', async () => {
    const requests = mockApi({ 'POST /pokedex/favorite/7': { status: 204 } })
    const { result } = await withSetup(useFavoritePokemon, '/admin/favorite-pokemon')
    await result.setIsFavoritePokemon(7)
    expect(requests).toHaveLength(1)
  })

  it.each(['/', '/pokedex/9999'])('sends nothing on %s', async (route) => {
    const requests = mockApi({})
    const { result } = await withSetup(useFavoritePokemon, route)
    await result.getIsFavoritePokemon()
    await result.setIsFavoritePokemon()
    expect(requests).toEqual([])
  })

  it.each(['getIsFavoritePokemon', 'setIsFavoritePokemon'] as const)('%s logs errors', async (method) => {
    const consoleError = allowConsoleError()
    const { result } = await withSetup(useFavoritePokemon, '/pokedex/25')
    await result[method]()
    expect(consoleError).toHaveBeenCalledOnce()
  })
})

describe('modal', () => {
  it('opens and closes, but does not open while loading', async () => {
    const { result } = await withSetup(useFavoritePokemon)

    result.openModal()
    expect(result.isShowModal.value).toBe(true)
    result.closeModal()
    expect(result.isShowModal.value).toBe(false)

    result.isLoadingButton.value = true
    result.openModal()
    expect(result.isShowModal.value).toBe(false)
  })
})
