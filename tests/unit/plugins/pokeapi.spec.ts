import { expect, it } from 'vitest'
import { pokeApiInstance } from '@/plugins/pokeapi'

it('configures PokeAPI from the environment', () => {
  expect(pokeApiInstance).toMatchObject({
    config: {
      cache: true,
      cacheImages: true,
      hostName: 'pokeapi.test',
      protocol: 'https',
      timeout: 10000,
      versionPath: '/api/v2/'
    }
  })
})
