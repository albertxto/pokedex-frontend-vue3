import { defineStore } from 'pinia'
import type { PokemonSearchItem } from '@/types/pokemon'

interface PokemonSearchState {
  input: string
  list: PokemonSearchItem[]
}

export const usePokemonSearchStore = defineStore('pokemonSearch', {
  state: (): PokemonSearchState => ({
    input: '',
    list: []
  })
})
