import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '@/constants/defaults'
import {
  createSeededRandom,
  getMonochromeShade,
  getPaletteColors,
  isValidHexColor,
  PREDEFINED_PALETTES,
  resolveWordColor,
} from '@/lib/palettes'
import { pickWordRotation } from '@/lib/layout'

describe('palettes and deterministic PRNG', () => {
  it('validates hex color strings', () => {
    expect(isValidHexColor('#0EA5E9')).toBe(true)
    expect(isValidHexColor('#fff')).toBe(true)
    expect(isValidHexColor('blue')).toBe(false)
    expect(isValidHexColor('#12345')).toBe(false)
  })

  it('returns matching predefined palette or custom palette', () => {
    expect(getPaletteColors(DEFAULT_SETTINGS.colors)).toEqual(
      PREDEFINED_PALETTES[0].colors,
    )
    expect(
      getPaletteColors({
        ...DEFAULT_SETTINGS.colors,
        paletteId: 'custom',
        customPalette: ['#111111', '#222222'],
      }),
    ).toEqual(['#111111', '#222222'])
  })

  it('produces reproducible sequences from seeded PRNG', () => {
    const a = createSeededRandom(42)
    const b = createSeededRandom(42)
    const seqA = Array.from({ length: 10 }, () => a())
    const seqB = Array.from({ length: 10 }, () => b())
    expect(seqA).toEqual(seqB)
  })

  it('generates valid hex shades in monochrome mode', () => {
    const top = getMonochromeShade('#0284C7', 1)
    const low = getMonochromeShade('#0284C7', 0)
    expect(isValidHexColor(top)).toBe(true)
    expect(isValidHexColor(low)).toBe(true)
    expect(top).not.toBe(low)

    const resolved = resolveWordColor(
      0,
      0.5,
      { ...DEFAULT_SETTINGS.colors, monochrome: true },
      createSeededRandom(1),
    )
    expect(isValidHexColor(resolved)).toBe(true)
  })

  it('picks rotations according to rotation mode', () => {
    const rng = createSeededRandom(7)
    expect(pickWordRotation('horizontal', 90, rng)).toBe(0)

    const ortho = Array.from({ length: 20 }, () =>
      pickWordRotation('orthogonal', 90, createSeededRandom(123)),
    )
    expect(ortho.every((a) => a === 0 || a === 90)).toBe(true)
  })
})
