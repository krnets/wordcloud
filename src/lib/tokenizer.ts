/**
 * Unicode-aware text normalization and tokenization.
 * Preserves Unicode letters/numbers (including accents, Cyrillic, Greek, CJK, etc.)
 * and internal apostrophes/hyphens (e.g. "don't", "client-side"), while stripping
 * surrounding punctuation and extraneous whitespace.
 */

export interface TokenizeOptions {
  caseSensitive?: boolean
  includeNumbers?: boolean
}

const WORD_PATTERN = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu
const PURE_NUMBER_PATTERN = /^\p{N}+$/u

export function normalizeText(text: string): string {
  if (!text) return ''
  return text
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .trim()
}

export function tokenizeText(text: string, options: TokenizeOptions = {}): string[] {
  const { caseSensitive = false, includeNumbers = false } = options
  const normalized = normalizeText(text)
  if (!normalized) return []

  const matches = normalized.match(WORD_PATTERN)
  if (!matches) return []

  const tokens: string[] = []
  for (const raw of matches) {
    // Normalize curly apostrophes to straight apostrophes
    const cleaned = raw.replace(/’/g, "'")
    if (!includeNumbers && PURE_NUMBER_PATTERN.test(cleaned)) {
      continue
    }
    tokens.push(caseSensitive ? cleaned : cleaned.toLowerCase())
  }
  return tokens
}

export function countCharacters(text: string): number {
  return text.length
}

export function countWords(text: string): number {
  const normalized = normalizeText(text)
  if (!normalized) return 0
  const matches = normalized.match(WORD_PATTERN)
  return matches ? matches.length : 0
}
