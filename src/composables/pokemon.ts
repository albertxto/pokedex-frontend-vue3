import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import type { Swiper } from 'swiper'
import { useRoute, useRouter } from 'vue-router'
import { usePokemonStore } from '@/stores/pokemon'
import { capitalize, pokedexNumberFormat } from '@/utils/stringFormat'
import { validatePokemonRoute } from '@/utils/validation'

export const usePokemon = () => {
  const pokemonStore = usePokemonStore()
  const route = useRoute()
  const router = useRouter()

  // State
  const {
    about: pokemonAbout,
    baseExperience: pokemonBaseExperience,
    baseHappiness: pokemonBaseHappiness,
    baseStats: pokemonBaseStats,
    eggGroupsText: pokemonEggGroups,
    evolutionChainId: pokemonEvolutionChainId,
    evolutions: pokemonEvolutions,
    formSelected: pokemonFormSelected,
    genders: pokemonGenders,
    genus: pokemonGenus,
    heightText: pokemonHeight,
    isLoading: pokemonIsLoading,
    isLoadingEvolution: pokemonIsLoadingEvolution,
    name: pokemonName,
    types: pokemonTypes,
    varietiesCount: pokemonVarietiesCount,
    varietyOptions: pokemonVarietyOptions,
    weightText: pokemonWeight
  } = storeToRefs(pokemonStore)

  // Computed
  const pokemonId = computed(() => pokedexNumberFormat(String(route.params.id)))
  const pokemonSwiper = computed({
    get: (): Swiper | null => pokemonStore.swiper,
    set: (value: Swiper) => {
      pokemonStore.setSwiper(value)
    }
  })

  // Method
  const calculatePokemonBaseStatPercentage = (stat = 0) => {
    return Number.parseFloat((stat * 100 / 255).toFixed(2))
  }

  const getPokemonById = async () => {
    // Validate route param id exist
    if (!route.params.id) return

    // Get pokemon id from route params
    const pokemonId = Number.parseInt(String(route.params.id))

    // Validate pokemon id must between 1 and pokemonCount
    if (validatePokemonRoute(pokemonId)) {
      router.replace({ name: 'pokedexInfo', params: { id: 1 } })
      return
    }

    // Call get pokemon by id API
    try {
      await pokemonStore.getPokemonById(pokemonId)
    } catch (error) {
      console.error(error)
    }

    // Reset pokemon form selected to default
    if (pokemonVarietiesCount.value) {
      pokemonFormSelected.value = Number(pokemonVarietyOptions.value[0].value)
    }

    // Set document title
    document.title = `${capitalize(pokemonName.value)} - Pokédex`
  }

  const getPokemonEvolutionChain = async () => {
    pokemonIsLoadingEvolution.value = true
    try {
      await pokemonStore.getPokemonEvolutionChain()
    } catch (error) {
      console.error(error)
    } finally {
      pokemonIsLoadingEvolution.value = false
    }
  }

  const getPokemonFormById = async (id = 1) => {
    try {
      await pokemonStore.getPokemonFormById(id)
    } catch (error) {
      console.error(error)
    }
  }

  return {
    calculatePokemonBaseStatPercentage,
    getPokemonById,
    getPokemonEvolutionChain,
    getPokemonFormById,
    pokemonAbout,
    pokemonBaseExperience,
    pokemonBaseHappiness,
    pokemonBaseStats,
    pokemonEggGroups,
    pokemonEvolutionChainId,
    pokemonEvolutions,
    pokemonFormSelected,
    pokemonGenders,
    pokemonGenus,
    pokemonHeight,
    pokemonId,
    pokemonIsLoading,
    pokemonIsLoadingEvolution,
    pokemonName,
    pokemonSwiper,
    pokemonTypes,
    pokemonVarietiesCount,
    pokemonVarietyOptions,
    pokemonWeight
  }
}
