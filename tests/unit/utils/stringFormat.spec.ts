import { describe, expect, it } from 'vitest'
import {
  capitalize, getIdFromPokeApiUrl, getPokemonImageUrlById, normalizePokeApiName, parseJwt,
  pokedexNumberFormat, thousandSeparator
} from '@/utils/stringFormat'

describe('capitalize', () => {
  it('capitalizes every word', () => {
    expect(capitalize('mr mime')).toBe('Mr Mime')
  })

  it('returns an empty string without text', () => {
    expect(capitalize()).toBe('')
  })
})

describe('getIdFromPokeApiUrl', () => {
  it('reads the id from the url', () => {
    expect(getIdFromPokeApiUrl('https://pokeapi.co/api/v2/pokemon/25/')).toBe(25)
  })

  it('returns NaN when the url has no id', () => {
    expect(getIdFromPokeApiUrl()).toBeNaN()
  })
})

describe('getPokemonImageUrlById', () => {
  it('builds the image url', () => {
    expect(getPokemonImageUrlById(25)).toBe('https://images.test/25.png')
  })

  it('uses the first Pokemon by default', () => {
    expect(getPokemonImageUrlById()).toBe('https://images.test/1.png')
  })
})

describe('normalizePokeApiName', () => {
  it('replaces every dash with a space', () => {
    expect(normalizePokeApiName('tapu-koko-totem')).toBe('tapu koko totem')
  })

  it('returns an empty string without name', () => {
    expect(normalizePokeApiName()).toBe('')
  })
})

describe('parseJwt', () => {
  it('decodes a base64url payload with non ASCII characters', () => {
    const payload = { email: 'a@b.test', name: 'Pokémon ÿþ?>', role: 'user', sub: 'u1' }
    const token = `header.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.signature`

    // Make sure the token has characters that differ from plain base64
    expect(token).toMatch(/[-_]/)
    expect(parseJwt(token)).toEqual(payload)
  })

  it('throws without a token', () => {
    expect(() => parseJwt()).toThrow()
  })
})

describe('pokedexNumberFormat', () => {
  it.each([[1, '#0001'], ['25', '#0025'], [1025, '#1025'], [10001, '#10001']])('formats %s as %s', (id, number) => {
    expect(pokedexNumberFormat(id)).toBe(number)
  })

  it('uses the first Pokemon by default', () => {
    expect(pokedexNumberFormat()).toBe('#0001')
  })
})

describe('thousandSeparator', () => {
  it('formats the number for the current locale', () => {
    expect(thousandSeparator(1025)).toBe(new Intl.NumberFormat().format(1025))
  })

  it('uses zero by default', () => {
    expect(thousandSeparator()).toBe('0')
  })
})
