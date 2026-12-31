import { describe, expect, it } from 'vitest'
import {
  colorsBg, colorsBgHover, colorsBorders, colorsOutlineHover, colorsRingFocus, colorsText,
  getButtonColor
} from '@/config/colors'

describe('getButtonColor', () => {
  it('returns the filled classes', () => {
    expect(getButtonColor('info', false, true))
      .toEqual([colorsBg.info, colorsBorders.info, colorsRingFocus.info, colorsBgHover.info])
  })

  it('returns the outlined classes', () => {
    expect(getButtonColor('info', true, true))
      .toEqual([colorsText.info, colorsBorders.info, colorsRingFocus.info, colorsOutlineHover.info])
  })

  it('leaves the hover classes out', () => {
    expect(getButtonColor('info', false, false).join(' ')).not.toContain('hover:')
  })
})
