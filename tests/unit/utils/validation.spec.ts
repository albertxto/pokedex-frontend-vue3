import { describe, expect, it } from 'vitest'
import { validatePokemonRoute } from '@/utils/validation'

describe('validatePokemonRoute', () => {
  it.each([1, '1', 25, 1025, '1025'])('accepts %s', (id) => {
    expect(validatePokemonRoute(id)).toBe(false)
  })

  it.each([undefined, '', 0, -1, 1026, '1026', 'pikachu', '25abc', Number.NaN])('rejects %s', (id) => {
    expect(validatePokemonRoute(id)).toBe(true)
  })
})
