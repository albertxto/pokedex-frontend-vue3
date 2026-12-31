// pokeapi-js-wrapper ships without types, only the endpoints used by the app are declared
declare module 'pokeapi-js-wrapper' {
  import type {
    EvolutionChainResponse, NamedResource, PokemonResponse, PokemonSpeciesResponse
  } from '@/types/pokeapi'

  export interface PokedexConfig {
    cache?: boolean
    cacheImages?: boolean
    hostName?: string
    protocol?: string
    timeout?: number
    versionPath?: string
  }

  export class Pokedex {
    constructor (config?: PokedexConfig)
    getEvolutionChainById (id: number): Promise<EvolutionChainResponse>
    getPokemonByName (name: number | string): Promise<PokemonResponse>
    getPokemonSpeciesByName (name: number | string): Promise<PokemonSpeciesResponse>
    getPokemonsList (config?: { limit?: number, offset?: number }): Promise<{ results: NamedResource[] }>
  }
}
