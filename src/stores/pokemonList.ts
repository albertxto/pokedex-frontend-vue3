import { defineStore } from 'pinia'
import { count as pokemonCount, limit as pokemonLimit } from '@/config/pokemon'
import { pokeApiInstance } from '@/plugins/pokeapi'
import type { PokemonListItem } from '@/types/pokemon'
import {
  getIdFromPokeApiUrl, getPokemonImageUrlById, pokedexNumberFormat
} from '@/utils/stringFormat'

interface PokemonListState {
  isLoadingButton: boolean
  isLoadingField: boolean
  isLoadMore: boolean
  list: PokemonListItem[]
  offset: number
}

export const usePokemonListStore = defineStore('pokemonList', {
  state: (): PokemonListState => ({
    isLoadingButton: true,
    isLoadingField: true,
    isLoadMore: false,
    list: [],
    offset: 0
  }),
  actions: {
    async getPokemonList (nextPage = false) {
      this.isLoadingButton = true

      if (!nextPage) {
        this.isLoadingField = true
        this.list = []
        this.offset = 0
      }

      const { offset } = this

      try {
        const { results } = await pokeApiInstance.getPokemonsList({ limit: pokemonLimit, offset })

        // Validate results cannot be greater than pokemon count in config file
        if (results.length && offset + results.length > pokemonCount) {
          const startIndex = getIdFromPokeApiUrl(results[0].url) - 1
          const spliceIndex = pokemonCount - startIndex
          results.splice(spliceIndex, results.length - spliceIndex)
        }

        this.list.push(...results.map((result) => {
          const pokemonId = getIdFromPokeApiUrl(result.url)
          return {
            id: pokemonId,
            image: getPokemonImageUrlById(pokemonId),
            name: result.name,
            number: pokedexNumberFormat(pokemonId)
          }
        }))

        this.isLoadMore = results.length === pokemonLimit
        if (this.isLoadMore) this.offset = offset + pokemonLimit
      } finally {
        this.isLoadingButton = false
        if (!nextPage) this.isLoadingField = false
      }
    }
  }
})
