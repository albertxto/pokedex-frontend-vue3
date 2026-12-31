export interface PokemonListItem {
  id: number
  image: string
  name: string
  number: string
}

export type FavoritePokemonListItem = Omit<PokemonListItem, 'name'>

export interface PokemonSearchItem {
  id: number
  name: string
}

export interface PokemonEvolution {
  detail: string
  fromId: number
  fromImage: string
  fromName: string
  toId: number
  toImage: string
  toName: string
}

export interface PokemonGender {
  label: 'MALE' | 'FEMALE'
  value: string
}

export interface PokemonStat {
  label: string
  value: number
}

export interface PokemonVariety {
  id: number
  image: string
  isDefault: boolean
  name: string
}
