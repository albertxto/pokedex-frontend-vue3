import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import { useFavoritePokemonStore } from '@/stores/favoritePokemon'
import { validatePokemonRoute } from '@/utils/validation'

export const useFavoritePokemon = () => {
  const favoritePokemonStore = useFavoritePokemonStore()
  const route = useRoute()

  // State
  const {
    favoriteSelected: favoritePokemonSelected,
    isFavorite,
    isLoadingButton,
    isLoadingField,
    isLoadMore,
    isShowModal,
    list: favoritePokemonList,
    listCount: favoritePokemonListCount
  } = storeToRefs(favoritePokemonStore)

  // Method
  const getRoutePokemonId = () => String(route.params.id ?? '')

  const closeModal = () => {
    isShowModal.value = false
  }

  const getFavoritePokemonList = async (nextPage = false) => {
    try {
      await favoritePokemonStore.getFavoritePokemonList(nextPage)
    } catch (error) {
      console.error(error)
    }
  }

  const getFavoritePokemonListCount = async () => {
    try {
      await favoritePokemonStore.getFavoritePokemonListCount()
    } catch (error) {
      console.error(error)
    }
  }

  const getIsFavoritePokemon = async () => {
    const pokemonId = getRoutePokemonId()
    if (validatePokemonRoute(pokemonId)) return
    try {
      await favoritePokemonStore.getIsFavoritePokemon(pokemonId)
    } catch (error) {
      console.error(error)
    }
  }

  const setIsFavoritePokemon = async (id: number | null = null) => {
    const pokemonId = id ?? getRoutePokemonId()
    if (id === null && validatePokemonRoute(pokemonId)) return

    try {
      await favoritePokemonStore.setIsFavoritePokemon(pokemonId)
    } catch (error) {
      console.error(error)
    }
  }

  const openModal = () => {
    if (isLoadingButton.value) return
    isShowModal.value = true
  }

  return {
    closeModal,
    favoritePokemonList,
    favoritePokemonListCount,
    favoritePokemonSelected,
    getFavoritePokemonList,
    getFavoritePokemonListCount,
    getIsFavoritePokemon,
    isFavorite,
    isLoadingButton,
    isLoadingField,
    isLoadMore,
    isShowModal,
    openModal,
    setIsFavoritePokemon
  }
}
