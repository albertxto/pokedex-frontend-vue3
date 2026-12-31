import { storeToRefs } from 'pinia'
import { usePokemonListStore } from '@/stores/pokemonList'

export const usePokemonList = () => {
  const store = usePokemonListStore()

  // State
  const {
    isLoadingButton,
    isLoadingField,
    isLoadMore,
    list: pokemonList,
    offset: pokemonListOffset
  } = storeToRefs(store)

  // Method
  const getPokemonList = async (nextPage = false) => {
    try {
      await store.getPokemonList(nextPage)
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
