import { describe, expect, it, vi } from 'vitest'
import PokedexList from '@/components/pokedex/list/index.vue'
import PokedexCard from '@/components/pokedex/PokedexCard.vue'
import PokedexSearch from '@/components/pokedex/search/index.vue'
import LazyImage from '@/components/shared/LazyImage.vue'
import PokedexCardSkeleton from '@/components/shared/PokedexCardSkeleton.vue'
import { pokeApiInstance } from '@/plugins/pokeapi'
import { usePokemonListStore } from '@/stores/pokemonList'
import { usePokemonSearchStore } from '@/stores/pokemonSearch'
import { IntersectionObserverStub, mountApp, resource, settle } from '../helpers'

const getPokemonsList = vi.mocked(pokeApiInstance.getPokemonsList)

const createResults = (length: number, start = 1) => ({
  results: Array.from({ length }, (_, index) => resource(`pokemon-${start + index}`, 'pokemon', start + index))
})

describe('PokedexCard', () => {
  const props = { image: 'https://images.test/25.png', name: 'pikachu', number: '#0025', pokemonId: 25 }

  it('links to the Pokemon', async () => {
    const { wrapper } = await mountApp(PokedexCard, { props })
    expect(wrapper.text()).toContain('pikachu')
    expect(wrapper.text()).toContain('#0025')
    expect(wrapper.attributes('href')).toBe('/pokedex/25')
    expect(wrapper.find('img').attributes()).toMatchObject({ alt: 'pikachu', src: props.image })
    expect(wrapper.findComponent(LazyImage).exists()).toBe(false)
  })

  it('can load its image lazily', async () => {
    const { wrapper } = await mountApp(PokedexCard, { props: { ...props, useLazyImage: true } })
    expect(wrapper.findComponent(LazyImage).props()).toEqual({ alt: 'pikachu', src: props.image })
  })

  it('is hidden without a Pokemon', async () => {
    const { wrapper } = await mountApp(PokedexCard, { props: { ...props, pokemonId: 0 } })
    expect(wrapper.find('a').exists()).toBe(false)
  })
})

describe('PokedexList', () => {
  it('shows placeholders, the first page and then the next page', async () => {
    let resolve = (_: ReturnType<typeof createResults>) => {}
    getPokemonsList
      .mockReturnValueOnce(new Promise((_resolve) => { resolve = _resolve }))
      .mockResolvedValueOnce(createResults(1, 201))
    const { wrapper } = await mountApp(PokedexList)
    expect(wrapper.findAllComponents(PokedexCardSkeleton)).toHaveLength(10)

    resolve(createResults(200))
    await settle()
    expect(wrapper.findAllComponents(PokedexCardSkeleton)).toHaveLength(0)
    expect(wrapper.findAllComponents(PokedexCard)).toHaveLength(200)

    IntersectionObserverStub.trigger(wrapper.find('#load-more svg').element)
    await settle()
    expect(wrapper.findAllComponents(PokedexCard)).toHaveLength(201)
    expect(wrapper.find('#load-more').exists()).toBe(false)
  })

  it('keeps a list that is already loaded', async () => {
    usePokemonListStore().$patch({
      isLoadingField: false, list: [{ id: 25, image: '', name: 'pikachu', number: '#0025' }]
    })
    const { wrapper } = await mountApp(PokedexList)
    expect(getPokemonsList).not.toHaveBeenCalled()
    expect(wrapper.findAllComponents(PokedexCard)).toHaveLength(1)
  })
})

describe('PokedexSearch', () => {
  it('shows the results', async () => {
    usePokemonSearchStore().list = [{ id: 25, name: 'pikachu' }]
    const { wrapper } = await mountApp(PokedexSearch, { route: '/pokedex/search' })
    expect(wrapper.findAllComponents(PokedexCard).map((card) => card.props())).toEqual([{
      image: 'https://images.test/25.png',
      name: 'pikachu',
      number: '#0025',
      pokemonId: 25,
      useLazyImage: false
    }])
  })
})
