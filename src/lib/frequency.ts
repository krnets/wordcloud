import { scaleLinear } from 'd3-scale'
import { createSeededRandom, resolveWordColor } from '@/lib/palettes'
import { isStopWord } from '@/lib/stopwords'
import { tokenizeText } from '@/lib/tokenizer'
import type {
  ColorSettings,
  FilterSettings,
  WordFrequencyItem,
} from '@/types/wordcloud'

export interface FrequencyAnalysisResult {
  totalTokens: number
  uniqueWords: number
  includedTotalCount: number
  items: WordFrequencyItem[]
}

export function normalizeExcludedWords(
  excludedWords: string[],
  caseSensitive: boolean,
): Set<string> {
  const set = new Set<string>()
  for (const raw of excludedWords) {
    const trimmed = raw.trim()
    if (!trimmed) continue
    set.add(caseSensitive ? trimmed : trimmed.toLowerCase())
  }
  return set
}

export function parseExcludedWordsInput(raw: string): string[] {
  if (!raw.trim()) return []
  const seen = new Set<string>()
  const result: string[] = []
  for (const part of raw.split(/[\n,;]+/)) {
    const cleaned = part.trim()
    if (cleaned && !seen.has(cleaned.toLowerCase())) {
      seen.add(cleaned.toLowerCase())
      result.push(cleaned)
    }
  }
  return result
}

export function analyzeWordFrequencies(
  text: string,
  filters: FilterSettings,
  colorSettings: ColorSettings,
  hiddenWords: string[] = [],
  seed = 42197,
): FrequencyAnalysisResult {
  const safeText =
    filters.maxInputLength > 0 && text.length > filters.maxInputLength
      ? text.slice(0, filters.maxInputLength)
      : text

  const tokens = tokenizeText(safeText, {
    caseSensitive: filters.caseSensitive,
    includeNumbers: filters.includeNumbers,
  })

  const totalTokens = tokens.length
  if (totalTokens === 0) {
    return {
      totalTokens: 0,
      uniqueWords: 0,
      includedTotalCount: 0,
      items: [],
    }
  }

  const excludedSet = normalizeExcludedWords(
    filters.excludedWords,
    filters.caseSensitive,
  )
  const hiddenSet = new Set(
    hiddenWords.map((w) => (filters.caseSensitive ? w : w.toLowerCase())),
  )

  const counts = new Map<string, number>()

  for (const token of tokens) {
    if (token.length < filters.minWordLength) continue
    if (filters.removeStopWords && isStopWord(token)) continue
    if (excludedSet.has(token)) continue
    counts.set(token, (counts.get(token) ?? 0) + 1)
  }

  const filteredEntries = Array.from(counts.entries())
    .filter(([, count]) => count >= filters.minFrequency)
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1]
      return a[0].localeCompare(b[0])
    })

  const includedTotalCount = filteredEntries.reduce(
    (sum, [, count]) => sum + count,
    0,
  )

  const minCount =
    filteredEntries.length > 0
      ? filteredEntries[filteredEntries.length - 1][1]
      : 1
  const maxCount = filteredEntries.length > 0 ? filteredEntries[0][1] : 1

  const rng = createSeededRandom(seed ^ 0x9e3779b9)

  const items: WordFrequencyItem[] = filteredEntries.map(
    ([word, count], index) => {
      const ratio =
        maxCount === minCount ? 1 : (count - minCount) / (maxCount - minCount)
      const lookupKey = filters.caseSensitive ? word : word.toLowerCase()
      return {
        rank: index + 1,
        word,
        count,
        percentage:
          includedTotalCount > 0 ? (count / includedTotalCount) * 100 : 0,
        color: resolveWordColor(index, ratio, colorSettings, rng),
        hidden: hiddenSet.has(lookupKey),
      }
    },
  )

  return {
    totalTokens,
    uniqueWords: items.length,
    includedTotalCount,
    items,
  }
}

/**
 * Scales a word's frequency into a font size between minFontSize and maxFontSize.
 */
export function computeFontSize(
  count: number,
  minCount: number,
  maxCount: number,
  minFontSize: number,
  maxFontSize: number,
): number {
  const safeMinFont = Math.max(8, Math.min(minFontSize, maxFontSize))
  const safeMaxFont = Math.max(safeMinFont, maxFontSize)

  if (maxCount <= minCount) {
    return Math.round((safeMinFont + safeMaxFont) / 2)
  }

  const scale = scaleLinear()
    .domain([minCount, maxCount])
    .range([safeMinFont, safeMaxFont])
    .clamp(true)

  return Math.round(scale(count))
}
