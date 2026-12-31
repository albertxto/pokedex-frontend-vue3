import { markRaw } from 'vue'
import { defineStore } from 'pinia'
import { pokeApiInstance } from '@/plugins/pokeapi'
import { getEvolutionDetail } from '@/utils/evolution'
import {
  getIdFromPokeApiUrl, getPokemonImageUrlById, normalizePokeApiName
} from '@/utils/stringFormat'

export const usePokemonStore = defineStore('pokemon', {
  state: () => ({
    about: '',
    baseExperience: 0,
    baseHappiness: 0,
    baseStats: [],
    eggGroups: [],
    evolutionChainId: 0,
    evolutions: [],
    formSelected: null,
    genderRate: -1,
    genus: '',
    height: 0,
    isLoading: true,
    isLoadingEvolution: false,
    name: '',
    swiper: null,
    types: [],
    varieties: [],
    weight: 0
  }),
  getters: {
    eggGroupsText: (state) => state.eggGroups.join(', '),
    genders: (state) => {
      switch (state.genderRate) {
        case 0:
          return [
            {
              label: 'MALE',
              value: '100%'
            },
            {
              label: 'FEMALE',
              value: '0%'
            }
          ]
        case 1:
          return [
            {
              label: 'MALE',
              value: '87.5%'
            },
            {
              label: 'FEMALE',
              value: '12.5%'
            }
          ]
        case 2:
          return [
            {
              label: 'MALE',
              value: '75%'
            },
            {
              label: 'FEMALE',
              value: '25%'
            }
          ]
        case 4:
          return [
            {
              label: 'MALE',
              value: '50%'
            },
            {
              label: 'FEMALE',
              value: '50%'
            }
          ]
        case 6:
          return [
            {
              label: 'MALE',
              value: '25%'
            },
            {
              label: 'FEMALE',
              value: '75%'
            }
          ]
        case 7:
          return [
            {
              label: 'MALE',
              value: '12.5%'
            },
            {
              label: 'FEMALE',
              value: '87.5%'
            }
          ]
        case 8:
          return [
            {
              label: 'MALE',
              value: '0%'
            },
            {
              label: 'FEMALE',
              value: '100%'
            }
          ]
        default:
          return 'Genderless'
      }
    },
    heightText: (state) => `${state.height * 10} cm`,
    varietiesCount: (state) => state.varieties.filter((variety) => !variety.isDefault).length,
    varietyOptions: (state) => state.varieties.map((variety) => ({
      label: variety.name,
      value: variety.id
    })),
    weightText: (state) => `${state.weight / 10} kg`
  },
  actions: {
    async getPokemonById (id) {
      try {
        const [pokemon, species] = await Promise.all([
          pokeApiInstance.getPokemonByName(id),
          pokeApiInstance.getPokemonSpeciesByName(id)
        ])
        this.setPokemon(pokemon)
        this.setPokemonSpecies(species)
      } catch (error) {
        console.error(error)
      } finally {
        this.isLoading = false
      }
    },

    async getPokemonEvolutionChain () {
      this.evolutions = []
      const { chain } = await pokeApiInstance.getEvolutionChainById(this.evolutionChainId)
      this.pushEvolutions(chain)
    },

    async getPokemonFormById (id) {
      this.setPokemon(await pokeApiInstance.getPokemonByName(id))
    },

    pushEvolutions (chain) {
      const fromId = getIdFromPokeApiUrl(chain?.species?.url)

      chain?.evolves_to?.forEach((evolve) => {
        const toId = getIdFromPokeApiUrl(evolve?.species?.url)

        this.evolutions.push({
          detail: getEvolutionDetail(evolve),
          fromId,
          fromImage: getPokemonImageUrlById(fromId),
          fromName: normalizePokeApiName(chain?.species?.name) || '',
          toId,
          toImage: getPokemonImageUrlById(toId),
          toName: normalizePokeApiName(evolve?.species?.name) || ''
        })

        // Call recursive function
        this.pushEvolutions(evolve)
      })
    },

    setPokemon (payload) {
      // Base experience
      this.baseExperience = payload.base_experience

      // Base stats
      this.baseStats = payload.stats.map((status) => ({
        label: status.stat.name,
        value: status.base_stat
      }))

      // Measurement
      this.height = payload.height
      this.weight = payload.weight

      // Name
      this.name = normalizePokeApiName(payload.name)

      // Types
      this.types = payload.types.map((pokemonType) => pokemonType.type.name)
    },

    setPokemonSpecies (payload) {
      // About
      this.about = payload.flavor_text_entries.find((flavorText) => (
        flavorText.language.name === 'en' &&
          (flavorText.version.name === 'scarlet' ||
          flavorText.version.name === 'violet' ||
          flavorText.version.name === 'legends-arceus' ||
          flavorText.version.name === 'sword' ||
          flavorText.version.name === 'shield' ||
          flavorText.version.name === 'ultra-sun' ||
          flavorText.version.name === 'ultra-moon' ||
          flavorText.version.name === 'x' ||
          flavorText.version.name === 'y')
      )).flavor_text

      // Base happiness
      this.baseHappiness = payload.base_happiness

      // Egg groups
      this.eggGroups = payload.egg_groups.map((eggGroup) => eggGroup.name)

      // Evolution chain ID
      this.evolutionChainId = Number.parseInt(getIdFromPokeApiUrl(payload.evolution_chain.url))

      // Gender
      this.genderRate = payload.gender_rate

      // Genus
      this.genus = payload.genera.find((genera) => genera.language.name === 'en').genus

      // Varieties
      this.varieties = payload.varieties.map((variety) => {
        const pokemonId = getIdFromPokeApiUrl(variety.pokemon.url)
        return {
          isDefault: variety.is_default,
          id: pokemonId,
          image: getPokemonImageUrlById(pokemonId),
          name: normalizePokeApiName(variety.pokemon.name)
        }
      })
    },

    setSwiper (swiper) {
      // Keep the Swiper instance out of Vue's reactivity system
      this.swiper = markRaw(swiper)
    }
  }
})
