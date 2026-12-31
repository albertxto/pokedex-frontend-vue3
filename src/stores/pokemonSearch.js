import { defineStore } from 'pinia'

export const usePokemonSearchStore = defineStore('pokemonSearch', {
  state: () => ({
    input: '',
    list: []
  })
})
