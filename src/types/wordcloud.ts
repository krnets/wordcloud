export type ThemeMode = 'light' | 'dark' | 'system'

export type SpiralType = 'archimedean' | 'rectangular'

export type RotationMode = 'horizontal' | 'orthogonal' | 'multi' | 'random'

export type FontFamilyOption =
  | 'Inter'
  | 'Space Grotesk'
  | 'Merriweather'
  | 'Playfair Display'
  | 'JetBrains Mono'
  | 'system-ui'

export type FontWeightOption = 400 | 500 | 600 | 700 | 800

export interface TypographySettings {
  fontFamily: FontFamilyOption
  fontWeight: FontWeightOption
  minFontSize: number
  maxFontSize: number
  wordPadding: number
}

export interface ColorSettings {
  paletteId: string
  customPalette: string[]
  backgroundColor: string
  transparentBackground: boolean
  randomizeColors: boolean
  monochrome: boolean
  monochromeColor: string
}

export interface LayoutSettings {
  maxWords: number
  rotationMode: RotationMode
  rotationAngle: number
  canvasWidth: number
  canvasHeight: number
  spiral: SpiralType
}

export interface FilterSettings {
  removeStopWords: boolean
  caseSensitive: boolean
  includeNumbers: boolean
  minWordLength: number
  minFrequency: number
  excludedWords: string[]
  maxInputLength: number
}

export interface WordCloudSettings {
  typography: TypographySettings
  colors: ColorSettings
  layout: LayoutSettings
  filters: FilterSettings
}

export interface ColorPalette {
  id: string
  name: string
  colors: string[]
}

export interface WordFrequencyItem {
  rank: number
  word: string
  count: number
  percentage: number
  color: string
  hidden: boolean
}

export interface PlacedWord {
  text: string
  count: number
  percentage: number
  size: number
  x: number
  y: number
  rotate: number
  font: string
  weight: FontWeightOption
  color: string
}

export interface CloudStats {
  totalWords: number
  uniqueWords: number
  displayedWords: number
  generationTimeMs: number
}

export interface ProjectFile {
  version: 1
  app: 'WordCloud'
  exportedAt: string
  sourceText: string
  seed: number
  theme: ThemeMode
  hiddenWords: string[]
  settings: WordCloudSettings
}

export type PngScale = 1 | 2 | 4
