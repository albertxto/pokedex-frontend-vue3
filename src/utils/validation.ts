import { count as pokemonCount } from '@/config/pokemon'

// Returns true when the id is not a valid Pokemon id
export const validatePokemonRoute = (pokemonId: number | string = '') => {
  const id = Number.parseInt(String(pokemonId))
  return !pokemonId || Number.isNaN(Number(pokemonId)) || id < 1 || id > pokemonCount
}
