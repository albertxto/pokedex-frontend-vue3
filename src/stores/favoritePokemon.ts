import { defineStore } from 'pinia'
import endpoints from '@/config/endpoints'
import { limit } from '@/config/favoritePokemon'
import { httpClient } from '@/plugins/http'
import type { CountResponse, PaginatedResponse } from '@/types/api'
import type { FavoritePokemonListItem } from '@/types/pokemon'
import { getPokemonImageUrlById, pokedexNumberFormat } from '@/utils/stringFormat'

interface FavoritePokemonState {
  favoriteSelected: number | null
  isFavorite: boolean
  isLoadingButton: boolean
  isLoadingField: boolean
  isLoadMore: boolean
  isShowModal: boolean
  list: FavoritePokemonListItem[]
  listCount: number
  page: number
}

export const useFavoritePokemonStore = defineStore('favoritePokemon', {
  state: (): FavoritePokemonState => ({
    favoriteSelected: null,
    isFavorite: false,
    isLoadingButton: false,
    isLoadingField: false,
    isLoadMore: false,
    isShowModal: false,
    list: [],
    listCount: 0,
    page: 1
  }),
  actions: {
    async getFavoritePokemonList (nextPage = false) {
      this.isLoadingButton = true

      if (!nextPage) {
        this.isLoadingField = true
        this.list = []
        this.page = 1
      }

      const { page } = this

      try {
        const { data } = await httpClient
          .get<PaginatedResponse<{ pokemon: number }>>(`${endpoints.FAVORITE_POKEMON_LIST}/?limit=${limit}&page=${page}`)
        const { results } = data

        this.list.push(...results.map((result) => ({
          id: result.pokemon,
          image: getPokemonImageUrlById(result.pokemon),
          number: pokedexNumberFormat(result.pokemon)
        })))

        this.isLoadMore = results.length === limit
        if (this.isLoadMore) this.page = page + 1

        return data
      } finally {
        this.isLoadingButton = false
        if (!nextPage) this.isLoadingField = false
      }
    },

    async getFavoritePokemonListCount () {
      const { data } = await httpClient
        .get<CountResponse>(`${endpoints.FAVORITE_POKEMON_LIST}${endpoints.COUNT}`)
      this.listCount = data.totalResults || 0
      return data
    },

    async getIsFavoritePokemon (pokemonId: number | string = '') {
      this.isLoadingButton = true
      try {
        const { data } = await httpClient
          .get<{ isFavorite?: boolean } | null>(`${endpoints.FAVORITE_POKEMON}/${pokemonId}`)
        this.isFavorite = !!data?.isFavorite
        return data
      } catch (error) {
        this.isFavorite = false
        throw error
      } finally {
        this.isLoadingButton = false
      }
    },

    async setIsFavoritePokemon (pokemonId: number | string = '') {
      this.isLoadingButton = true
      const { isFavorite } = this
      try {
        const { data } = await httpClient.post(`${endpoints.FAVORITE_POKEMON}/${pokemonId}`)
        this.isFavorite = !isFavorite
        return data
      } finally {
        this.isLoadingButton = false
      }
    }
  }
})
