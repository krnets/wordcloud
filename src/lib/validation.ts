import { DEFAULT_SEED, DEFAULT_SETTINGS, FONT_FAMILIES, FONT_WEIGHTS } from '@/constants/defaults'
import { isValidHexColor, PREDEFINED_PALETTES } from '@/lib/palettes'
import type {
  FontFamilyOption,
  FontWeightOption,
  ProjectFile,
  RotationMode,
  SpiralType,
  ThemeMode,
  WordCloudSettings,
} from '@/types/wordcloud'

export interface ValidationResult<T> {
  valid: boolean
  data?: T
  errors: string[]
}

const VALID_THEMES: ReadonlySet<string> = new Set(['light', 'dark', 'system'])
const VALID_SPIRALS: ReadonlySet<string> = new Set(['archimedean', 'rectangular'])
const VALID_ROTATION_MODES: ReadonlySet<string> = new Set([
  'horizontal',
  'orthogonal',
  'multi',
  'random',
])
const VALID_FONT_FAMILIES: ReadonlySet<string> = new Set(
  FONT_FAMILIES.map((f) => f.value),
)
const VALID_FONT_WEIGHTS: ReadonlySet<number> = new Set(
  FONT_WEIGHTS.map((w) => w.value),
)
const VALID_PALETTE_IDS: ReadonlySet<string> = new Set([
  ...PREDEFINED_PALETTES.map((p) => p.id),
  'custom',
])

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.max(min, Math.min(max, Math.round(value)))
}

export function validateSettings(input: unknown): ValidationResult<WordCloudSettings> {
  const errors: string[] = []
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['Settings must be an object.'] }
  }

  const obj = input as Record<string, unknown>
  const rawTypo = (obj.typography ?? {}) as Record<string, unknown>
  const rawColors = (obj.colors ?? {}) as Record<string, unknown>
  const rawLayout = (obj.layout ?? {}) as Record<string, unknown>
  const rawFilters = (obj.filters ?? {}) as Record<string, unknown>

  const minFontSize = clampNumber(
    rawTypo.minFontSize,
    8,
    120,
    DEFAULT_SETTINGS.typography.minFontSize,
  )
  const maxFontSize = clampNumber(
    rawTypo.maxFontSize,
    12,
    240,
    DEFAULT_SETTINGS.typography.maxFontSize,
  )
  if (minFontSize > maxFontSize) {
    errors.push('Minimum font size cannot exceed maximum font size.')
  }

  const fontFamily = VALID_FONT_FAMILIES.has(String(rawTypo.fontFamily))
    ? (rawTypo.fontFamily as FontFamilyOption)
    : DEFAULT_SETTINGS.typography.fontFamily

  const fontWeight = VALID_FONT_WEIGHTS.has(Number(rawTypo.fontWeight))
    ? (Number(rawTypo.fontWeight) as FontWeightOption)
    : DEFAULT_SETTINGS.typography.fontWeight

  const wordPadding = clampNumber(
    rawTypo.wordPadding,
    0,
    32,
    DEFAULT_SETTINGS.typography.wordPadding,
  )

  const paletteId = VALID_PALETTE_IDS.has(String(rawColors.paletteId))
    ? String(rawColors.paletteId)
    : DEFAULT_SETTINGS.colors.paletteId

  const customPalette = Array.isArray(rawColors.customPalette)
    ? rawColors.customPalette
        .filter((c): c is string => typeof c === 'string' && isValidHexColor(c))
        .slice(0, 16)
    : DEFAULT_SETTINGS.colors.customPalette

  const backgroundColor =
    typeof rawColors.backgroundColor === 'string' &&
    isValidHexColor(rawColors.backgroundColor)
      ? rawColors.backgroundColor
      : DEFAULT_SETTINGS.colors.backgroundColor

  const monochromeColor =
    typeof rawColors.monochromeColor === 'string' &&
    isValidHexColor(rawColors.monochromeColor)
      ? rawColors.monochromeColor
      : DEFAULT_SETTINGS.colors.monochromeColor

  const maxWords = clampNumber(
    rawLayout.maxWords,
    1,
    500,
    DEFAULT_SETTINGS.layout.maxWords,
  )
  const rotationMode = VALID_ROTATION_MODES.has(String(rawLayout.rotationMode))
    ? (rawLayout.rotationMode as RotationMode)
    : DEFAULT_SETTINGS.layout.rotationMode
  const rotationAngle = clampNumber(
    rawLayout.rotationAngle,
    0,
    90,
    DEFAULT_SETTINGS.layout.rotationAngle,
  )
  const canvasWidth = clampNumber(
    rawLayout.canvasWidth,
    300,
    4000,
    DEFAULT_SETTINGS.layout.canvasWidth,
  )
  const canvasHeight = clampNumber(
    rawLayout.canvasHeight,
    200,
    4000,
    DEFAULT_SETTINGS.layout.canvasHeight,
  )
  const spiral = VALID_SPIRALS.has(String(rawLayout.spiral))
    ? (rawLayout.spiral as SpiralType)
    : DEFAULT_SETTINGS.layout.spiral

  const minWordLength = clampNumber(
    rawFilters.minWordLength,
    1,
    30,
    DEFAULT_SETTINGS.filters.minWordLength,
  )
  const minFrequency = clampNumber(
    rawFilters.minFrequency,
    1,
    1000,
    DEFAULT_SETTINGS.filters.minFrequency,
  )
  const maxInputLength = clampNumber(
    rawFilters.maxInputLength,
    1000,
    1_000_000,
    DEFAULT_SETTINGS.filters.maxInputLength,
  )
  const excludedWords = Array.isArray(rawFilters.excludedWords)
    ? rawFilters.excludedWords
        .filter((w): w is string => typeof w === 'string' && w.trim().length > 0)
        .map((w) => w.trim())
        .slice(0, 500)
    : []

  const sanitized: WordCloudSettings = {
    typography: {
      fontFamily,
      fontWeight,
      minFontSize: Math.min(minFontSize, maxFontSize),
      maxFontSize: Math.max(minFontSize, maxFontSize),
      wordPadding,
    },
    colors: {
      paletteId,
      customPalette:
        customPalette.length > 0
          ? customPalette
          : DEFAULT_SETTINGS.colors.customPalette,
      backgroundColor,
      transparentBackground:
        typeof rawColors.transparentBackground === 'boolean'
          ? rawColors.transparentBackground
          : DEFAULT_SETTINGS.colors.transparentBackground,
      randomizeColors:
        typeof rawColors.randomizeColors === 'boolean'
          ? rawColors.randomizeColors
          : DEFAULT_SETTINGS.colors.randomizeColors,
      monochrome:
        typeof rawColors.monochrome === 'boolean'
          ? rawColors.monochrome
          : DEFAULT_SETTINGS.colors.monochrome,
      monochromeColor,
    },
    layout: {
      maxWords,
      rotationMode,
      rotationAngle,
      canvasWidth,
      canvasHeight,
      spiral,
    },
    filters: {
      removeStopWords:
        typeof rawFilters.removeStopWords === 'boolean'
          ? rawFilters.removeStopWords
          : DEFAULT_SETTINGS.filters.removeStopWords,
      caseSensitive:
        typeof rawFilters.caseSensitive === 'boolean'
          ? rawFilters.caseSensitive
          : DEFAULT_SETTINGS.filters.caseSensitive,
      includeNumbers:
        typeof rawFilters.includeNumbers === 'boolean'
          ? rawFilters.includeNumbers
          : DEFAULT_SETTINGS.filters.includeNumbers,
      minWordLength,
      minFrequency,
      excludedWords,
      maxInputLength,
    },
  }

  return {
    valid: errors.length === 0,
    data: sanitized,
    errors,
  }
}

export function validateProjectFile(input: unknown): ValidationResult<ProjectFile> {
  const errors: string[] = []
  if (!input || typeof input !== 'object') {
    return {
      valid: false,
      errors: ['Project file must contain a valid JSON object.'],
    }
  }

  const obj = input as Record<string, unknown>

  if (obj.app !== undefined && obj.app !== 'WordCloud') {
    errors.push('Unrecognized project application identifier.')
  }

  if (obj.version !== undefined && obj.version !== 1) {
    errors.push(`Unsupported project version: ${String(obj.version)}.`)
  }

  if (typeof obj.sourceText !== 'string') {
    errors.push('Project file is missing a valid "sourceText" string.')
  }

  if (!obj.settings || typeof obj.settings !== 'object') {
    errors.push('Project file is missing a valid "settings" object.')
  }

  if (errors.length > 0) {
    return { valid: false, errors }
  }

  const settingsResult = validateSettings(obj.settings)
  if (!settingsResult.valid || !settingsResult.data) {
    return { valid: false, errors: settingsResult.errors }
  }

  const maxLen = settingsResult.data.filters.maxInputLength
  const sourceText = (obj.sourceText as string).slice(0, maxLen)

  const seed =
    typeof obj.seed === 'number' && Number.isFinite(obj.seed)
      ? Math.abs(Math.floor(obj.seed))
      : DEFAULT_SEED

  const theme: ThemeMode = VALID_THEMES.has(String(obj.theme))
    ? (obj.theme as ThemeMode)
    : 'system'

  const hiddenWords = Array.isArray(obj.hiddenWords)
    ? obj.hiddenWords
        .filter((w): w is string => typeof w === 'string' && w.trim().length > 0)
        .slice(0, 1000)
    : []

  return {
    valid: true,
    data: {
      version: 1,
      app: 'WordCloud',
      exportedAt:
        typeof obj.exportedAt === 'string'
          ? obj.exportedAt
          : new Date().toISOString(),
      sourceText,
      seed,
      theme,
      hiddenWords,
      settings: settingsResult.data,
    },
    errors: [],
  }
}

export function validateTextUploadFile(
  fileName: string,
  sizeBytes: number,
  maxBytes = 2 * 1024 * 1024,
): ValidationResult<true> {
  const errors: string[] = []
  const lower = fileName.toLowerCase()
  if (!lower.endsWith('.txt') && !lower.endsWith('.md')) {
    errors.push('Only .txt and .md files are supported.')
  }
  if (sizeBytes > maxBytes) {
    errors.push(
      `File exceeds the maximum upload size of ${Math.round(maxBytes / (1024 * 1024))} MB.`,
    )
  }
  return errors.length === 0
    ? { valid: true, data: true, errors: [] }
    : { valid: false, errors }
}
