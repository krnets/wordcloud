import type { ColorPalette, ColorSettings } from '@/types/wordcloud'

export const PREDEFINED_PALETTES: ColorPalette[] = [
  {
    id: 'ocean',
    name: 'Ocean',
    colors: ['#0284C7', '#0EA5E9', '#38BDF8', '#0891B2', '#14B8A6', '#3B82F6'],
  },
  {
    id: 'sunset',
    name: 'Sunset',
    colors: ['#C2410C', '#EA580C', '#F59E0B', '#E11D48', '#DB2777', '#9333EA'],
  },
  {
    id: 'forest',
    name: 'Forest',
    colors: ['#166534', '#15803D', '#059669', '#0F766E', '#4D7C0F', '#65A30D'],
  },
  {
    id: 'berry',
    name: 'Berry',
    colors: ['#7E22CE', '#9333EA', '#C026D3', '#DB2777', '#E11D48', '#4F46E5'],
  },
  {
    id: 'earth',
    name: 'Earth',
    colors: ['#78350F', '#B45309', '#A16207', '#3F6212', '#115E59', '#9A3412'],
  },
  {
    id: 'slate',
    name: 'Slate',
    colors: ['#0F172A', '#334155', '#475569', '#1E3A8A', '#0F766E', '#64748B'],
  },
  {
    id: 'vivid',
    name: 'Vivid',
    colors: ['#2563EB', '#7C3AED', '#EC4899', '#F97316', '#10B981', '#06B6D4'],
  },
  {
    id: 'pastel-ink',
    name: 'Nordic',
    colors: ['#2E3440', '#4C566A', '#5E81AC', '#81A1C1', '#88C0D0', '#BF616A', '#D08770', '#A3BE8C'],
  },
]

export function getPaletteColors(colorSettings: ColorSettings): string[] {
  if (colorSettings.paletteId === 'custom') {
    const valid = colorSettings.customPalette.filter(isValidHexColor)
    return valid.length > 0 ? valid : PREDEFINED_PALETTES[0].colors
  }

  const found = PREDEFINED_PALETTES.find((p) => p.id === colorSettings.paletteId)
  return found ? found.colors : PREDEFINED_PALETTES[0].colors
}

export function isValidHexColor(value: string): boolean {
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(value.trim())
}

function normalizeHex(hex: string): string {
  const clean = hex.trim()
  if (/^#[0-9A-Fa-f]{3}$/.test(clean)) {
    const r = clean[1]
    const g = clean[2]
    const b = clean[3]
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase()
  }
  return clean.toUpperCase()
}

/**
 * Generates shaded variations of a base hex color for monochrome mode
 * so higher-frequency words remain visually distinct from lower-frequency ones.
 */
export function getMonochromeShade(baseHex: string, ratio: number): string {
  if (!isValidHexColor(baseHex)) {
    return '#0284C7'
  }
  const normalized = normalizeHex(baseHex)
  const r = parseInt(normalized.slice(1, 3), 16)
  const g = parseInt(normalized.slice(3, 5), 16)
  const b = parseInt(normalized.slice(5, 7), 16)

  // Ratio 1 => full rich base color; ratio 0 => softer/lighter tint (up to 48% toward neutral)
  const clamped = Math.max(0, Math.min(1, ratio))
  const mix = (1 - clamped) * 0.45
  const nr = Math.round(r + (235 - r) * mix)
  const ng = Math.round(g + (240 - g) * mix)
  const nb = Math.round(b + (245 - b) * mix)

  return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`
}

/**
 * Deterministic PRNG (Mulberry32) used for reproducible layouts and color randomization.
 */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function resolveWordColor(
  index: number,
  ratio: number,
  colorSettings: ColorSettings,
  rng: () => number,
): string {
  if (colorSettings.monochrome) {
    return getMonochromeShade(colorSettings.monochromeColor, ratio)
  }

  const colors = getPaletteColors(colorSettings)
  if (colorSettings.randomizeColors) {
    const pick = Math.floor(rng() * colors.length)
    return colors[pick % colors.length]
  }

  return colors[index % colors.length]
}
