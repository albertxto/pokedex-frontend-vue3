import { describe, expect, it } from 'vitest'
import AppFooter from '@/components/footer/AppFooter.vue'
import HomePage from '@/components/home/index.vue'
import NavigationCard from '@/components/home/NavigationCard.vue'
import { mountApp } from '../helpers'

describe('NavigationCard', () => {
  it.each([
    ['danger', 'bg-orange-700'],
    ['dark', 'bg-slate-900'],
    ['info', 'bg-blue-600'],
    ['primary', 'bg-violet-900'],
    ['success', 'bg-teal-700'],
    ['warning', 'bg-yellow-500']
  ])('is %s', async (color, className) => {
    const { wrapper } = await mountApp(NavigationCard, { props: { color, label: 'Moves' } })
    expect(wrapper.text()).toBe('Moves')
    expect(wrapper.find('div').classes()).toContain(className)
  })

  it('looks inactive when it is disabled', async () => {
    const { wrapper } = await mountApp(NavigationCard, { props: { label: 'Moves' } })
    expect(wrapper.find('div').classes()).toContain('hover:opacity-75')
    await wrapper.setProps({ disabled: true })
    expect(wrapper.find('div').classes()).toContain('cursor-default')
  })
})

describe('HomePage', () => {
  it('links to the available pages', async () => {
    const { wrapper } = await mountApp(HomePage)
    const cards = wrapper.findAll('#navigation-list a').map((card) => [card.text(), card.attributes('href')])
    expect(cards).toEqual([
      ['Pokédex', '/pokedex'], ['Dashboard', '/auth/login'], ['Moves', '/#'], ['Abilities', '/#'],
      ['Items', '/#'], ['Type Effects', '/#']
    ])
  })
})

describe('AppFooter', () => {
  it('links to GitHub and can stick to the bottom', async () => {
    const { wrapper } = await mountApp(AppFooter)
    expect(wrapper.find('a').attributes('href')).toBe('https://github.test/')
    expect(wrapper.classes()).toContain('relative')
    await wrapper.setProps({ absolute: true })
    expect(wrapper.classes()).toContain('absolute')
  })
})
