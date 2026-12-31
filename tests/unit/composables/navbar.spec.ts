import { expect, it, vi } from 'vitest'
import { useNavbar } from '@/composables/navbar'

it('fills the navbar after scrolling more than 10px', () => {
  const { isNavbarScrolled, navbarComputedClass, navbarHandleScroll } = useNavbar()
  expect(navbarComputedClass.value).toBe('bg-transparent')

  vi.stubGlobal('scrollY', 11)
  navbarHandleScroll()
  expect(isNavbarScrolled.value).toBe(true)
  expect(navbarComputedClass.value).toContain('shadow-xl')

  vi.stubGlobal('scrollY', 10)
  navbarHandleScroll()
  expect(isNavbarScrolled.value).toBe(false)
  expect(navbarComputedClass.value).toBe('bg-transparent')
})
