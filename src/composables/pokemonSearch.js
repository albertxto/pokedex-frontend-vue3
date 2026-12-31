import { storeToRefs } from 'pinia'
import pokemonData from '@/config/pokemon.json'
import { usePokemonSearchStore } from '@/stores/pokemonSearch'

export const usePokemonSearch = () => {
  const pokemonSearchStore = usePokemonSearchStore()

  // State
  const {
    input: pokemonSearchInput,
    list: pokemonSearchList
  } = storeToRefs(pokemonSearchStore)

  return {
    pokemonData,
    pokemonSearchInput,
    pokemonSearchList
  }
}
