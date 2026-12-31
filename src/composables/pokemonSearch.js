import { storeToRefs } from 'pinia'
import pokemonData from '@/config/pokemon.json'
import { usePokemonSearchStore } from '@/stores/pokemonSearch'

export const usePokemonSearch = () => {
  // State
  const {
    input: pokemonSearchInput,
    list: pokemonSearchList
  } = storeToRefs(usePokemonSearchStore())

  return {
    pokemonData,
    pokemonSearchInput,
    pokemonSearchList
  }
}
