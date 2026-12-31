import { describe, expect, it } from 'vitest'
import type { EvolutionChainLink, EvolutionDetailResponse } from '@/types/pokeapi'
import { getEvolutionDetail } from '@/utils/evolution'
import { resource } from '../helpers'

const createLink = (...details: Partial<EvolutionDetailResponse>[]): EvolutionChainLink => ({
  evolution_details: details.map((detail) => ({
    gender: null,
    held_item: null,
    item: null,
    known_move: null,
    location: null,
    min_affection: null,
    min_beauty: null,
    min_happiness: null,
    min_level: null,
    needs_overworld_rain: false,
    party_species: null,
    party_type: null,
    relative_physical_stats: null,
    time_of_day: '',
    trade_species: null,
    trigger: resource('level-up'),
    turn_upside_down: false,
    ...detail
  })),
  evolves_to: [],
  species: resource('ivysaur', 'pokemon-species', 2)
})

describe('getEvolutionDetail', () => {
  it.each<[string, Partial<EvolutionDetailResponse>]>([
    ['(level 16)', { min_level: 16 }],
    ['(high friendship)', { min_happiness: 160 }],
    ['(affection in pokemon amie)', { min_affection: 2 }],
    ['(level up with min beauty 171)', { min_beauty: 171 }],
    ['(day time)', { time_of_day: 'day' }],
    ['(night time)', { time_of_day: 'night' }],
    ['(use water stone)', { item: resource('water-stone') }],
    ['(female)', { gender: 1 }],
    ['(male)', { gender: 2 }],
    ['(during rain)', { needs_overworld_rain: true }],
    ['(with mime jr in party)', { party_species: resource('mime-jr') }],
    ['(dark type pokemon in party)', { party_type: resource('dark') }],
    ['(attack > defense)', { relative_physical_stats: 1 }],
    ['(attack < defense)', { relative_physical_stats: -1 }],
    ['(attack = defense)', { relative_physical_stats: 0 }],
    ['(level up near mt coronet)', { location: resource('mt-coronet') }],
    ['(level up while knowing ancient power)', { known_move: resource('ancient-power') }],
    ['(holding console upside down)', { turn_upside_down: true }],
    ['(trade)', { trigger: resource('trade') }],
    ['(has a spare slot in the party and extra pokeball)', { trigger: resource('shed') }],
    ['(trainer spins and strikes a pose)', { trigger: resource('spin') }],
    ['(take damage)', { trigger: resource('take-damage') }],
    ['(landing 3 critical hits in a single battle)', { trigger: resource('three-critical-hits') }],
    ['(shown the scroll in the tower of darkness)', { trigger: resource('tower-of-darkness') }],
    ['(shown the scroll in the tower of waters)', { trigger: resource('tower-of-waters') }],
    ['(other)', { trigger: resource('other') }],
    ['(while holding kings rock)', { held_item: resource('kings-rock') }],
    ['(with shelmet)', { trade_species: resource('shelmet') }]
  ])('describes %s', (text, detail) => {
    expect(getEvolutionDetail(createLink(detail))).toBe(text)
  })

  it('joins several conditions in a fixed order', () => {
    expect(getEvolutionDetail(createLink(
      { held_item: resource('metal-coat'), trigger: resource('trade') },
      { min_level: 20, time_of_day: 'night' }
    ))).toBe('(trade, while holding metal coat, level 20, night time)')
  })

  it('returns an empty string without conditions', () => {
    expect(getEvolutionDetail(createLink())).toBe('')
    expect(getEvolutionDetail(createLink({}))).toBe('')
  })
})
