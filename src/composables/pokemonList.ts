import { storeToRefs } from 'pinia'
import { usePokemonListStore } from '@/stores/pokemonList'

export const usePokemonList = () => {
  const pokemonListStore = usePokemonListStore()

  // State
  const {
    isLoadingButton,
    isLoadingField,
    isLoadMore,
    list: pokemonList,
    offset: pokemonListOffset
  } = storeToRefs(pokemonListStore)

  // Method
  const getPokemonList = async (nextPage = false) => {
    try {
      await pokemonListStore.getPokemonList(nextPage)
    } catch (error) {
      console.error(error)
    }
  }

  return {
    getPokemonList,
    isLoadingButton,
    isLoadingField,
    isLoadMore,
    pokemonList,
    pokemonListOffset
  }
}
