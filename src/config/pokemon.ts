export const count = 1025

export const limit = 200

export const stats: Record<string, string> = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed'
}

export const types: Record<string, { color: string } | undefined> = {
  bug: {
    color: 'bg-lime-600'
  },
  dark: {
    color: 'bg-zinc-900'
  },
  dragon: {
    color: 'bg-indigo-700'
  },
  electric: {
    color: 'bg-amber-300'
  },
  fairy: {
    color: 'bg-pink-300'
  },
  fighting: {
    color: 'bg-red-900'
  },
  fire: {
    color: 'bg-red-400'
  },
  flying: {
    color: 'bg-violet-400'
  },
  ghost: {
    color: 'bg-violet-900'
  },
  grass: {
    color: 'bg-teal-400'
  },
  ground: {
    color: 'bg-yellow-600'
  },
  ice: {
    color: 'bg-sky-300'
  },
  normal: {
    color: 'bg-neutral-500'
  },
  poison: {
    color: 'bg-purple-600'
  },
  psychic: {
    color: 'bg-pink-400'
  },
  rock: {
    color: 'bg-yellow-700'
  },
  steel: {
    color: 'bg-slate-400'
  },
  water: {
    color: 'bg-blue-400'
  }
}
