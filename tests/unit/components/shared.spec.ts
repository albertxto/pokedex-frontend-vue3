import { ArrowPathIcon } from '@heroicons/vue/24/outline'
import { CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/vue/24/solid'
import { describe, expect, it } from 'vitest'
import AppButton from '@/components/shared/AppButton.vue'
import AppCard from '@/components/shared/AppCard.vue'
import AppCheckbox from '@/components/shared/AppCheckbox.vue'
import AppInput from '@/components/shared/AppInput.vue'
import AppModal from '@/components/shared/AppModal.vue'
import AppNotification from '@/components/shared/AppNotification.vue'
import AppRadio from '@/components/shared/AppRadio.vue'
import AppSelect from '@/components/shared/AppSelect.vue'
import AppSkeleton from '@/components/shared/AppSkeleton.vue'
import AppTable from '@/components/shared/AppTable.vue'
import AppTabs from '@/components/shared/AppTabs.vue'
import AppTd from '@/components/shared/AppTd.vue'
import LazyImage from '@/components/shared/LazyImage.vue'
import LazyLoad from '@/components/shared/LazyLoad.vue'
import LinearProgress from '@/components/shared/LinearProgress.vue'
import PokedexCardSkeleton from '@/components/shared/PokedexCardSkeleton.vue'
import { colorsBg, colorsOutline } from '@/config/colors'
import { hasIcon, IntersectionObserverStub, mountApp } from '../helpers'

describe('AppButton', () => {
  it('is a medium white button by default', async () => {
    const { wrapper } = await mountApp(AppButton, { slots: { default: 'Save' } })
    expect(wrapper.text()).toBe('Save')
    expect(wrapper.attributes('type')).toBe('button')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['px-6', 'text-sm', 'bg-white']))
    expect(wrapper.attributes('disabled')).toBeUndefined()
  })

  it.each([['sm', 'px-4'], ['xs', 'px-2']])('supports size %s', async (size, padding) => {
    const { wrapper } = await mountApp(AppButton, { props: { size } })
    expect(wrapper.classes()).toContain(padding)
  })

  it('replaces its content with a spinner and is disabled while loading', async () => {
    const { wrapper } = await mountApp(AppButton, { props: { loading: true }, slots: { default: 'Save' } })
    expect(wrapper.text()).toBe('')
    expect(hasIcon(wrapper, ArrowPathIcon)).toBe(true)
    expect(wrapper.attributes('disabled')).toBeDefined()
  })

  it.each([[false, 'opacity-70'], [true, 'opacity-50']])('fades when disabled with outline %s', async (outline, opacity) => {
    const { wrapper } = await mountApp(AppButton, { props: { disabled: true, outline } })
    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.classes()).toContain(opacity)
  })
})

describe('AppCard', () => {
  it('shows the header and footer only when they are given', async () => {
    const { wrapper } = await mountApp(AppCard, { slots: { default: 'Body' } })
    expect(wrapper.text()).toBe('Body')
    expect(wrapper.find('header').exists()).toBe(false)
    expect(wrapper.find('footer').exists()).toBe(false)

    const { wrapper: full } = await mountApp(AppCard, { slots: { footer: 'Footer', header: 'Header' } })
    expect(full.find('header').text()).toBe('Header')
    expect(full.find('footer').text()).toBe('Footer')
  })
})

describe('AppCheckbox', () => {
  it('shows the label and emits the new value', async () => {
    const { wrapper } = await mountApp(AppCheckbox, { props: { label: 'Remember me' } })
    expect(wrapper.text()).toBe('Remember me')
    await wrapper.find('input').setValue(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })
})

describe('AppInput', () => {
  it('emits the trimmed value', async () => {
    const { wrapper } = await mountApp(AppInput, { props: { modelValue: 'Ash', placeholder: 'Name' } })
    const input = wrapper.find('input')
    expect(input.element.value).toBe('Ash')
    expect(input.attributes()).toMatchObject({ placeholder: 'Name', type: 'text' })
    expect(input.classes()).toEqual(expect.arrayContaining(['border', 'bg-white']))

    await input.setValue(' Red ')
    expect(wrapper.emitted('update:modelValue')).toEqual([['Red']])
  })

  it('can be borderless and transparent', async () => {
    const { wrapper } = await mountApp(AppInput, { props: { borderless: true, transparent: true } })
    expect(wrapper.find('input').classes()).toEqual(expect.arrayContaining(['border-0', 'bg-transparent']))
  })

  it('squares the corners next to a slot', async () => {
    const { wrapper } = await mountApp(AppInput, { slots: { left: '@', right: '.com' } })
    expect(wrapper.text()).toBe('@.com')
    expect(wrapper.find('input').classes()).toEqual(expect.arrayContaining(['rounded-l-none', 'rounded-r-none']))
  })

  it('shows and hides a password', async () => {
    const { wrapper } = await mountApp(AppInput, { props: { type: 'password' } })
    const getType = () => wrapper.find('input').attributes('type')
    expect(getType()).toBe('password')

    await wrapper.find('button').trigger('click')
    expect(getType()).toBe('text')

    await wrapper.find('button').trigger('click')
    expect(getType()).toBe('password')
  })
})

describe('AppModal', () => {
  it('renders in the body only while it is shown', async () => {
    const { wrapper } = await mountApp(AppModal, { slots: { default: 'Sure?', footer: 'Confirm' } })
    expect(document.querySelector('.modal-mask')).toBeNull()

    await wrapper.setProps({ show: true })
    expect(document.querySelector('.modal-mask')?.textContent).toMatch(/Sure\?.*Confirm/s)
  })

  it('closes on a click outside of the card', async () => {
    const { wrapper } = await mountApp(AppModal, { props: { show: true }, slots: { default: '<p>Sure?</p>' } })
    const content = document.querySelector<HTMLElement>('.modal-mask p')!
    const backdrop = document.querySelector<HTMLElement>('.modal-mask > div')!

    content.click()
    expect(wrapper.emitted('close')).toBeUndefined()

    backdrop.click()
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})

describe('AppNotification', () => {
  it.each([
    ['success', true, false], ['danger', false, true], ['info', false, false]
  ] as const)('shows the icon for %s', async (color, hasSuccessIcon, hasDangerIcon) => {
    const { wrapper } = await mountApp(AppNotification, { props: { color }, slots: { default: 'Saved' } })
    expect(wrapper.text()).toBe('Saved')
    expect(wrapper.classes().join(' ')).toContain(colorsBg[color])
    expect(hasIcon(wrapper, CheckCircleIcon)).toBe(hasSuccessIcon)
    expect(hasIcon(wrapper, ExclamationCircleIcon)).toBe(hasDangerIcon)
  })

  it('can be outlined', async () => {
    const { wrapper } = await mountApp(AppNotification, { props: { color: 'info', outline: true } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(colorsOutline.info))
  })

  it('emits dismiss', async () => {
    const { wrapper } = await mountApp(AppNotification)
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('dismiss')).toHaveLength(1)
  })

  it('replaces the dismiss button with the right slot', async () => {
    const { wrapper } = await mountApp(AppNotification, { slots: { right: 'Undo' } })
    expect(wrapper.text()).toBe('Undo')
    expect(wrapper.find('button').exists()).toBe(false)
  })
})

describe('AppRadio', () => {
  it('is checked for its own value and emits it', async () => {
    const { wrapper } = await mountApp(AppRadio, {
      props: { label: 'Admin', modelValue: 'user', name: 'role', val: 'admin' }
    })
    const input = wrapper.find('input')
    expect(wrapper.text()).toBe('Admin')
    expect(input.attributes('name')).toBe('role')
    expect(input.element.checked).toBe(false)

    await input.setValue(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([['admin']])

    await wrapper.setProps({ modelValue: 'admin' })
    expect(input.element.checked).toBe(true)
  })
})

describe('AppSelect', () => {
  it('lists the options and emits the selected value', async () => {
    const { wrapper } = await mountApp(AppSelect, {
      props: { modelValue: 1, options: [{ label: 'Bulbasaur', value: 1 }, { label: 'Ivysaur', value: 2 }] }
    })
    expect(wrapper.findAll('option').map((option) => option.text())).toEqual(['Bulbasaur', 'Ivysaur'])
    expect(wrapper.find('select').element.value).toBe('1')
    expect(wrapper.find('select').classes()).toEqual(expect.arrayContaining(['border', 'bg-white']))

    await wrapper.find('select').setValue(2)
    expect(wrapper.emitted('update:modelValue')).toEqual([[2]])
  })

  it('can be borderless and transparent, and is empty by default', async () => {
    const { wrapper } = await mountApp(AppSelect, { props: { borderless: true, transparent: true } })
    expect(wrapper.findAll('option')).toHaveLength(0)
    expect(wrapper.find('select').classes()).toEqual(expect.arrayContaining(['border-0', 'bg-transparent']))
  })
})

describe('AppSkeleton', () => {
  it('uses the given shape', async () => {
    const { wrapper } = await mountApp(AppSkeleton)
    expect(wrapper.classes()).toContain('rounded-sm')
    await wrapper.setProps({ type: 'rounded-full' })
    expect(wrapper.classes()).toContain('rounded-full')
  })
})

describe('AppTable', () => {
  it('shows the columns, header and rows', async () => {
    const { wrapper } = await mountApp(AppTable, {
      props: { columns: [{ align: 'center', label: 'Actions', name: 'actions' }] },
      slots: { default: '<tr><td>Row</td></tr>', header: '<h3>Users</h3>' }
    })
    expect(wrapper.find('h3').text()).toBe('Users')
    expect(wrapper.find('th').text()).toBe('Actions')
    expect(wrapper.find('th').classes()).toContain('text-center')
    expect(wrapper.find('tbody').text()).toBe('Row')
  })

  it('has no columns by default', async () => {
    const { wrapper } = await mountApp(AppTable)
    expect(wrapper.findAll('th')).toHaveLength(0)
  })
})

describe('AppTabs', () => {
  const tabs = [
    { label: 'About', value: 'ABOUT' },
    { label: 'Stats', value: 'STATS' },
    { disable: true, label: 'Moves', value: 'MOVES' }
  ]

  it('activates the clicked tab', async () => {
    const { wrapper } = await mountApp(AppTabs, { props: { tabs } })
    const links = wrapper.findAll('a')
    expect(links[0].classes()).toContain('active')

    await links[1].trigger('click')
    expect(wrapper.emitted('change')).toEqual([['STATS']])
    expect(links[0].classes()).not.toContain('active')
    expect(links[1].classes()).toContain('active')
  })

  it('ignores a disabled tab', async () => {
    const { wrapper } = await mountApp(AppTabs, { props: { tabs } })
    const link = wrapper.findAll('a')[2]
    expect(link.classes()).toContain('cursor-not-allowed')
    await link.trigger('click')
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(link.classes()).not.toContain('active')
  })

  it('has no tabs by default', async () => {
    const { wrapper } = await mountApp(AppTabs)
    expect(wrapper.findAll('li')).toHaveLength(0)
  })
})

describe('AppTd', () => {
  it('passes the colspan on', async () => {
    const { wrapper } = await mountApp(AppTd, { props: { colspan: 5 }, slots: { default: 'Cell' } })
    expect(wrapper.text()).toBe('Cell')
    expect(wrapper.attributes('colspan')).toBe('5')
  })
})

describe('LazyImage', () => {
  it('loads the image once it is visible', async () => {
    const { wrapper } = await mountApp(LazyImage, { props: { alt: 'Pikachu', src: 'https://images.test/25.png' } })
    const image = wrapper.element as HTMLImageElement
    expect(image.alt).toBe('Pikachu')
    expect(image.getAttribute('src')).toBeNull()

    IntersectionObserverStub.trigger(image, false)
    expect(image.getAttribute('src')).toBeNull()

    IntersectionObserverStub.trigger(image)
    expect(image.src).toBe('https://images.test/25.png')
    expect(image.classList.contains('lazy-image')).toBe(false)
    expect(IntersectionObserverStub.instances[0].elements).toEqual([])
  })
})

describe('LazyLoad', () => {
  it('emits every time it becomes visible', async () => {
    const { wrapper } = await mountApp(LazyLoad)
    const icon = wrapper.find('svg').element

    IntersectionObserverStub.trigger(icon, false)
    expect(wrapper.emitted('intersect')).toBeUndefined()

    IntersectionObserverStub.trigger(icon)
    IntersectionObserverStub.trigger(icon)
    expect(wrapper.emitted('intersect')).toHaveLength(2)
  })
})

describe('LinearProgress', () => {
  it.each([[39, 'bg-green-500'], [38, 'bg-red-500']])('colors %i with %s', async (value, color) => {
    const { wrapper } = await mountApp(LinearProgress, { props: { value } })
    const bar = wrapper.find<HTMLElement>('[style]')
    expect(bar.classes()).toContain(color)
    expect(bar.element.style.width).toBe(`${value}%`)
  })

  it('supports two sizes', async () => {
    const { wrapper } = await mountApp(LinearProgress)
    expect(wrapper.find('.h-2').exists()).toBe(true)
    await wrapper.setProps({ size: 'sm' })
    expect(wrapper.find('.h-2').exists()).toBe(false)
    expect(wrapper.find('.h-1').exists()).toBe(true)
  })
})

describe('PokedexCardSkeleton', () => {
  it('shows the Pokeball placeholder', async () => {
    const { wrapper } = await mountApp(PokedexCardSkeleton)
    expect(wrapper.html()).toContain('pokeball.png')
  })
})
