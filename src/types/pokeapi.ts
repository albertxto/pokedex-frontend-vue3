// Subset of the PokeAPI v2 responses that the app reads, see https://pokeapi.co/docs/v2

export interface NamedResource {
  name: string
  url: string
}

export interface PokemonResponse {
  base_experience: number
  height: number
  name: string
  stats: { base_stat: number, stat: NamedResource }[]
  types: { type: NamedResource }[]
  weight: number
}

export interface PokemonSpeciesResponse {
  base_happiness: number
  egg_groups: NamedResource[]
  evolution_chain: { url: string }
  flavor_text_entries: { flavor_text: string, language: NamedResource, version: NamedResource }[]
  gender_rate: number
  genera: { genus: string, language: NamedResource }[]
  varieties: { is_default: boolean, pokemon: NamedResource }[]
}

export interface EvolutionDetailResponse {
  gender: number | null
  held_item: NamedResource | null
  item: NamedResource | null
  known_move: NamedResource | null
  location: NamedResource | null
  min_affection: number | null
  min_beauty: number | null
  min_happiness: number | null
  min_level: number | null
  needs_overworld_rain: boolean
  party_species: NamedResource | null
  party_type: NamedResource | null
  relative_physical_stats: number | null
  time_of_day: string
  trade_species: NamedResource | null
  trigger: NamedResource | null
  turn_upside_down: boolean
}

export interface EvolutionChainLink {
  evolution_details: EvolutionDetailResponse[]
  evolves_to: EvolutionChainLink[]
  species: NamedResource
}

export interface EvolutionChainResponse {
  chain: EvolutionChainLink
}
