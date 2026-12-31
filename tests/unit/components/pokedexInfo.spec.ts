import type { Swiper } from 'swiper'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import PokedexGenderField from '@/components/pokedex/info/about/PokedexGenderField.vue'
import PokemonBreeding from '@/components/pokedex/info/about/PokemonBreeding.vue'
import PokemonBaseStats from '@/components/pokedex/info/baseStats/PokemonBaseStats.vue'
import PokemonEvolution from '@/components/pokedex/info/evolution/PokemonEvolution.vue'
import PokemonEvolutionChain from '@/components/pokedex/info/evolution/PokemonEvolutionChain.vue'
import PokemonEvolutionImage from '@/components/pokedex/info/evolution/PokemonEvolutionImage.vue'
import PokedexInfo from '@/components/pokedex/info/index.vue'
import PokedexBackground from '@/components/pokedex/info/PokedexBackground.vue'
import PokedexField from '@/components/pokedex/info/PokedexField.vue'
import PokedexSection from '@/components/pokedex/info/PokedexSection.vue'
import PokedexSlider from '@/components/pokedex/info/PokedexSlider.vue'
import PokedexSwiper from '@/components/pokedex/info/PokedexSwiper.vue'
import PokemonFormSelect from '@/components/pokedex/info/PokemonFormSelect.vue'
import PokemonType from '@/components/pokedex/info/PokemonType.vue'
import AppTabs from '@/components/shared/AppTabs.vue'
import LinearProgress from '@/components/shared/LinearProgress.vue'
import { pokeApiInstance } from '@/plugins/pokeapi'
import { usePokemonStore } from '@/stores/pokemon'
import {
  createPokemon, createSpecies, findByText, mountApp, resource, settle
} from '../helpers'

// Swiper needs a real layout, so only the props and events that the app uses are kept
vi.mock('swiper/vue', () => ({
  Swiper: defineComponent({
    name: 'SwiperStub',
    inheritAttrs: false,
    props: { height: Number, initialSlide: Number },
    emits: ['slideChange', 'swiper'],
    setup: (_, { slots }) => () => h('div', slots.default?.())
  }),
  SwiperSlide: defineComponent({ setup: (_, { slots }) => () => h('div', slots.default?.()) })
}))

const pokeApi = vi.mocked(pokeApiInstance)

const createSwiper = () => {
  const swiper = { disable: vi.fn(), enable: vi.fn(), slideTo: vi.fn() }
  usePokemonStore().setSwiper(swiper as unknown as Swiper)
  return swiper
}

beforeEach(() => {
  pokeApi.getPokemonByName.mockResolvedValue(createPokemon())
  pokeApi.getPokemonSpeciesByName.mockResolvedValue(createSpecies())
  pokeApi.getEvolutionChainById.mockResolvedValue({
    chain: {
      evolution_details: [],
      evolves_to: [{
        evolution_details: [], evolves_to: [], species: resource('ivysaur', 'pokemon-species', 2)
      }],
      species: resource('bulbasaur', 'pokemon-species', 1)
    }
  })
})

describe('PokedexInfo', () => {
  it('shows the Pokemon and follows the url', async () => {
    const { router, wrapper } = await mountApp(PokedexInfo, { route: '/pokedex/1' })
    expect(wrapper.find('h1').text()).toBe('bulbasaur')
    expect(wrapper.text()).toContain('#0001')
    expect(wrapper.text()).toContain('Seed Pokémon')
    expect(wrapper.findAllComponents(PokemonType).map((type) => type.text())).toEqual(['grass', 'poison'])
    expect(wrapper.find('#pokemon-about').text()).toBe('A strange seed.')
    expect(wrapper.find('#pokemon-measurement').text()).toMatch(/Height\s*70 cm\s*Weight\s*6.9 kg/)
    expect(wrapper.find('#pokemon-training').text()).toMatch(/Base EXP\s*64\s*Base Happiness\s*50/)

    pokeApi.getPokemonByName.mockResolvedValue(createPokemon({ name: 'ivysaur' }))
    await router.push('/pokedex/2')
    await settle()
    expect(wrapper.find('h1').text()).toBe('ivysaur')
  })
})

describe('PokedexBackground', () => {
  it.each([
    ['gray while loading', true, ['grass'], 'animate-pulse'],
    ['the color of the first type', false, ['grass', 'poison'], 'bg-teal-400'],
    ['gray for an unknown type', false, ['stellar'], 'bg-slate-400']
  ])('is %s', async (_, isLoading, types, className) => {
    usePokemonStore().$patch({ isLoading, types })
    const { wrapper } = await mountApp(PokedexBackground, { route: '/pokedex/1' })
    expect(wrapper.find('section > div').classes()).toContain(className)
  })
})

describe('PokedexField and PokedexSection', () => {
  it('show a label and their content', async () => {
    const options = { props: { label: 'Gender' }, slots: { default: 'Male' } }
    expect((await mountApp(PokedexField, options)).wrapper.text()).toMatch(/Gender\s*Male/)
    expect((await mountApp(PokedexSection, options)).wrapper.text()).toMatch(/Gender\s*Male/)
  })

  it('have no label by default', async () => {
    expect((await mountApp(PokedexField)).wrapper.text()).toBe('')
    expect((await mountApp(PokemonType)).wrapper.text()).toBe('')

    const { wrapper } = await mountApp(PokedexSection)
    expect(wrapper.text()).toBe('')
    expect(wrapper.find('.gap-3').exists()).toBe(true)
    await wrapper.setProps({ size: 'md' })
    expect(wrapper.find('.gap-6').exists()).toBe(true)
  })
})

describe('PokedexSlider', () => {
  it('switches between the tabs', async () => {
    usePokemonStore().setPokemon(createPokemon())
    const { wrapper } = await mountApp(PokedexSlider, { route: '/pokedex/1' })
    const openTab = async (name: string) => {
      await findByText(wrapper, 'a', name).trigger('click')
      await settle()
    }
    expect(wrapper.find('#pokemon-about').exists()).toBe(true)

    await openTab('Base Stats')
    expect(wrapper.find('#pokemon-about').exists()).toBe(false)
    expect(wrapper.find('#base-stat-hp').exists()).toBe(true)

    await openTab('Evolution')
    expect(wrapper.find('#base-stat-hp').exists()).toBe(false)
    expect(wrapper.text()).toContain('Evolution Chain')

    await openTab('Moves')
    expect(wrapper.text()).toContain('Evolution Chain')

    wrapper.findComponent(AppTabs).vm.$emit('change')
    await settle()
    expect(wrapper.find('#pokemon-about').exists()).toBe(true)
  })
})

describe('PokemonBreeding', () => {
  it('shows both genders and the egg groups', async () => {
    usePokemonStore().setPokemonSpecies(createSpecies())
    const { wrapper } = await mountApp(PokemonBreeding)
    expect(wrapper.findAllComponents(PokedexGenderField).map((gender) => gender.props())).toEqual([
      { gender: 'MALE', value: '87.5%' }, { gender: 'FEMALE', value: '12.5%' }
    ])
    expect(wrapper.text()).toContain('monster, plant')
  })

  it('shows genderless Pokemon', async () => {
    const { wrapper } = await mountApp(PokemonBreeding)
    expect(wrapper.text()).toContain('Genderless')
    expect(wrapper.findComponent(PokedexGenderField).exists()).toBe(false)
  })
})

describe('PokedexGenderField', () => {
  it.each([['MALE', '/male.png', 'w-3'], ['FEMALE', '/female.png', 'w-2']])('shows the icon for %s', async (gender, icon, width) => {
    const { wrapper } = await mountApp(PokedexGenderField, { props: { gender, value: '50%' } })
    expect(wrapper.text()).toBe('50%')
    expect(wrapper.find('img').attributes('src')).toContain(icon)
    expect(wrapper.find('img').classes()).toContain(width)
  })
})

describe('PokemonBaseStats', () => {
  it('shows a label, value and progress bar for every stat', async () => {
    usePokemonStore().baseStats = [
      { label: 'hp', value: 45 }, { label: 'special-attack', value: 255 }
    ]
    const { wrapper } = await mountApp(PokemonBaseStats)
    expect(wrapper.find('#base-stat-hp').text()).toMatch(/HP\s*45/)
    expect(wrapper.find('#base-stat-special-attack').text()).toMatch(/Sp. Atk\s*255/)
    expect(wrapper.findAllComponents(LinearProgress).map((bar) => bar.props('value'))).toEqual([17.65, 100])
  })
})

describe('PokedexSwiper', () => {
  const mountSwiper = async () => {
    const mounted = await mountApp(PokedexSwiper, { attachTo: document.body, route: '/pokedex/25' })
    return { ...mounted, swiper: mounted.wrapper.findComponent({ name: 'SwiperStub' }) }
  }

  it('starts at the current Pokemon and keeps the Swiper instance', async () => {
    const { swiper, wrapper } = await mountSwiper()
    const instance = {}
    expect(swiper.props('initialSlide')).toBe(24)
    expect(wrapper.findAll('img')).toHaveLength(1025)

    swiper.vm.$emit('swiper', instance)
    expect(usePokemonStore().swiper).toBe(instance)
  })

  it('opens the Pokemon of the new slide and restores its default image', async () => {
    const { router, swiper, wrapper } = await mountSwiper()
    const image = wrapper.find<HTMLImageElement>('#pokemon-26').element
    image.src = 'https://images.test/10100.png'

    swiper.vm.$emit('slideChange', { activeIndex: 25 })
    await settle()

    expect(router.currentRoute.value.path).toBe('/pokedex/26')
    expect(image.src).toBe('https://images.test/26.png')
  })

  it('ignores a slide without image', async () => {
    const { router, swiper, wrapper } = await mountSwiper()
    wrapper.find('#pokemon-26').element.remove()
    swiper.vm.$emit('slideChange', { activeIndex: 25 })
    await settle()
    expect(router.currentRoute.value.path).toBe('/pokedex/26')
  })

  it('adapts its height to the window until it is unmounted', async () => {
    const { swiper, wrapper } = await mountSwiper()
    const resize = async (innerWidth: number) => {
      vi.stubGlobal('innerWidth', innerWidth)
      window.dispatchEvent(new Event('resize'))
      await nextTick()
    }
    await resize(640)
    expect(swiper.props('height')).toBe(240)
    await resize(639)
    expect(swiper.props('height')).toBe(160)

    const removeEventListener = vi.spyOn(window, 'removeEventListener')
    wrapper.unmount()
    expect(removeEventListener).toHaveBeenCalledWith('resize', expect.any(Function))
  })
})

describe('PokemonFormSelect', () => {
  const mountSelect = async () => {
    usePokemonStore().setPokemonSpecies(createSpecies())
    return mountApp(PokemonFormSelect, { attachTo: document.body, route: '/pokedex/1' })
  }

  const addImage = () => {
    const image = document.createElement('img')
    image.id = 'pokemon-1'
    document.body.append(image)
    return image
  }

  it('shows the selected form and blocks the swiper while it loads', async () => {
    const swiper = createSwiper()
    const image = addImage()
    const { wrapper } = await mountSelect()
    expect(wrapper.find('select').element.value).toBe('1')

    await wrapper.find('select').setValue(10001)
    expect(swiper.disable).toHaveBeenCalledOnce()
    expect(swiper.enable).not.toHaveBeenCalled()
    await settle()

    expect(pokeApi.getPokemonByName).toHaveBeenCalledWith(10001)
    expect(image.src).toBe('https://images.test/10001.png')
    expect(swiper.enable).toHaveBeenCalledOnce()
  })

  it('works without swiper and image', async () => {
    const { wrapper } = await mountSelect()
    await wrapper.find('select').setValue(10001)
    await settle()
    expect(pokeApi.getPokemonByName).toHaveBeenCalledWith(10001)
  })

  it('does nothing without a selected form', async () => {
    const { wrapper } = await mountSelect()
    usePokemonStore().formSelected = null
    await wrapper.trigger('change')
    expect(pokeApi.getPokemonByName).not.toHaveBeenCalled()
  })
})

describe('PokemonEvolution', () => {
  it('shows a placeholder and then the evolutions', async () => {
    const { wrapper } = await mountApp(PokemonEvolution, { route: '/pokedex/1' })
    expect(wrapper.findAllComponents(PokemonEvolutionChain)).toHaveLength(1)
    expect(wrapper.text()).toMatch(/bulbasaur\s*ivysaur/)

    usePokemonStore().isLoadingEvolution = true
    await settle()
    expect(wrapper.findAllComponents(PokemonEvolutionChain)).toHaveLength(1)
    expect(wrapper.text()).not.toContain('bulbasaur')
  })

  it('tells when there is no evolution', async () => {
    pokeApi.getEvolutionChainById.mockResolvedValue({
      chain: { evolution_details: [], evolves_to: [], species: resource('tauros') }
    })
    const { wrapper } = await mountApp(PokemonEvolution)
    expect(wrapper.text()).toContain('No evolution')
  })

  it('reloads only for another evolution chain', async () => {
    const store = usePokemonStore()
    store.evolutionChainId = 1
    await mountApp(PokemonEvolution)
    expect(pokeApi.getEvolutionChainById).toHaveBeenCalledTimes(1)

    store.evolutionChainId = 2
    await settle()
    expect(pokeApi.getEvolutionChainById).toHaveBeenLastCalledWith(2)

    store.evolutionChainId = 0
    await settle()
    expect(pokeApi.getEvolutionChainById).toHaveBeenCalledTimes(2)
  })
})

describe('PokemonEvolutionImage', () => {
  const props = { image: 'https://images.test/2.png', name: 'ivysaur', pokemonId: 2 }

  it.each(['img', '.cursor-pointer:not(img)'])('opens the Pokemon with a click on %s', async (selector) => {
    const swiper = createSwiper()
    const { router, wrapper } = await mountApp(PokemonEvolutionImage, { props, route: '/pokedex/1' })

    await wrapper.find(selector).trigger('click')
    await settle()

    expect(router.currentRoute.value.path).toBe('/pokedex/2')
    expect(swiper.slideTo).toHaveBeenCalledWith(1)
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('works before the swiper is ready', async () => {
    const { router, wrapper } = await mountApp(PokemonEvolutionImage, { props, route: '/pokedex/1' })
    await wrapper.find('img').trigger('click')
    await settle()
    expect(router.currentRoute.value.path).toBe('/pokedex/2')
  })

  it('ignores a click on the current Pokemon', async () => {
    const swiper = createSwiper()
    const { wrapper } = await mountApp(PokemonEvolutionImage, { props, route: '/pokedex/2' })
    await wrapper.find('img').trigger('click')
    expect(swiper.slideTo).not.toHaveBeenCalled()
    expect(window.scrollTo).not.toHaveBeenCalled()
  })

  it('shows a placeholder without a Pokemon', async () => {
    const { wrapper } = await mountApp(PokemonEvolutionImage)
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.text()).toBe('')
  })
})
