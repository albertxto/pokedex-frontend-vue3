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
    if (validatePokemonRoute(route.params.id)) return
    try {
      await favoritePokemonStore.getIsFavoritePokemon(route.params.id)
    } catch (error) {
      console.error(error)
    }
  }

  const setIsFavoritePokemon = async (id = 0) => {
    let pokemonId = 0
    if (id > 0) pokemonId = id
    else if (validatePokemonRoute(route.params.id)) return
    else pokemonId = route.params.id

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
