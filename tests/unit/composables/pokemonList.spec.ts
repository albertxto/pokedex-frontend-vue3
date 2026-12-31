import { expect, it, vi } from 'vitest'
import { usePokemonList } from '@/composables/pokemonList'
import { pokeApiInstance } from '@/plugins/pokeapi'
import { allowConsoleError, resource } from '../helpers'

const getPokemonsList = vi.mocked(pokeApiInstance.getPokemonsList)

it('loads the first and the next page', async () => {
  getPokemonsList
    .mockResolvedValueOnce({ results: [resource('bulbasaur')] })
    .mockResolvedValueOnce({ results: [resource('ivysaur', 'pokemon', 2)] })
  const { getPokemonList, pokemonList } = usePokemonList()

  await getPokemonList()
  await getPokemonList(true)

  expect(pokemonList.value.map(({ name }) => name)).toEqual(['bulbasaur', 'ivysaur'])
})

it('logs errors', async () => {
  const consoleError = allowConsoleError()
  getPokemonsList.mockRejectedValue(new Error('Failed'))
  await usePokemonList().getPokemonList()
  expect(consoleError).toHaveBeenCalledOnce()
})
