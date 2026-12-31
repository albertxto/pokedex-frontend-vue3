import type { EvolutionChainLink } from '@/types/pokeapi'
import { normalizePokeApiName } from '@/utils/stringFormat'

// Describe how a Pokemon evolves, e.g. "(level 16)"
export const getEvolutionDetail = (evolve: EvolutionChainLink) => {
  const evolutionDetails: string[] = []
  evolve?.evolution_details?.forEach((evolutionDetail) => {
    // Level up
    if (evolutionDetail?.min_level) {
      evolutionDetails.push(`level ${evolutionDetail.min_level}`)
    }
    // Friendship
    if (evolutionDetail?.min_happiness) {
      evolutionDetails.push('high friendship')
    }
    // Affection
    if (evolutionDetail?.min_affection) {
      evolutionDetails.push('affection in pokemon amie')
    }
    // Min beauty
    if (evolutionDetail?.min_beauty) {
      evolutionDetails.push(`level up with min beauty ${evolutionDetail.min_beauty}`)
    }
    // Time of day
    if (evolutionDetail?.time_of_day === 'day') {
      evolutionDetails.push('day time')
    } else if (evolutionDetail?.time_of_day === 'night') {
      evolutionDetails.push('night time')
    }
    // Use item
    if (evolutionDetail?.item?.name) {
      evolutionDetails.push(`use ${normalizePokeApiName(evolutionDetail.item.name)}`)
    }
    // Gender specific
    if (evolutionDetail?.gender === 1) {
      evolutionDetails.push('female')
    } else if (evolutionDetail?.gender === 2) {
      evolutionDetails.push('male')
    }
    // During rain
    if (evolutionDetail?.needs_overworld_rain) {
      evolutionDetails.push('during rain')
    }
    // Party species
    if (evolutionDetail?.party_species?.name) {
      evolutionDetails.push(
        `with ${normalizePokeApiName(evolutionDetail.party_species.name)} in party`
      )
    }
    // Party type
    if (evolutionDetail?.party_type?.name) {
      evolutionDetails.push(`${evolutionDetail.party_type.name} type pokemon in party`)
    }
    // Relative physical stats
    if (evolutionDetail?.relative_physical_stats === 1) {
      evolutionDetails.push('attack > defense')
    } else if (evolutionDetail?.relative_physical_stats === -1) {
      evolutionDetails.push('attack < defense')
    } else if (evolutionDetail?.relative_physical_stats === 0) {
      evolutionDetails.push('attack = defense')
    }
    // Level up near certain location
    if (evolutionDetail?.location?.name) {
      evolutionDetails.push(
        `level up near ${normalizePokeApiName(evolutionDetail.location.name)}`
      )
    }
    // Level up while knowing certain move
    if (evolutionDetail?.known_move?.name) {
      evolutionDetails.push(
        `level up while knowing ${normalizePokeApiName(evolutionDetail.known_move.name)}`
      )
    }
    // Turn upside down
    if (evolutionDetail?.turn_upside_down) {
      evolutionDetails.push('holding console upside down')
    }
    // Trigger
    if (evolutionDetail?.trigger?.name === 'trade') {
      evolutionDetails.push('trade')
    } else if (evolutionDetail?.trigger?.name === 'shed') {
      evolutionDetails.push('has a spare slot in the party and extra pokeball')
    } else if (evolutionDetail?.trigger?.name === 'spin') {
      evolutionDetails.push('trainer spins and strikes a pose')
    } else if (evolutionDetail?.trigger?.name === 'take-damage') {
      evolutionDetails.push('take damage')
    } else if (evolutionDetail?.trigger?.name === 'three-critical-hits') {
      evolutionDetails.push('landing 3 critical hits in a single battle')
    } else if (evolutionDetail?.trigger?.name === 'tower-of-darkness') {
      evolutionDetails.push('shown the scroll in the tower of darkness')
    } else if (evolutionDetail?.trigger?.name === 'tower-of-waters') {
      evolutionDetails.push('shown the scroll in the tower of waters')
    } else if (evolutionDetail?.trigger?.name === 'other') {
      evolutionDetails.push('other')
    }
    // Holding item
    if (evolutionDetail?.held_item?.name) {
      evolutionDetails.push(
        `while holding ${normalizePokeApiName(evolutionDetail.held_item.name)}`
      )
    }
    // Trade species
    if (evolutionDetail?.trade_species?.name) {
      evolutionDetails.push(`with ${normalizePokeApiName(evolutionDetail.trade_species.name)}`)
    }
  })

  return evolutionDetails.length ? `(${evolutionDetails.join(', ')})` : ''
}
