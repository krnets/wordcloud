import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '@/constants/defaults'
import {
  analyzeWordFrequencies,
  computeFontSize,
  parseExcludedWordsInput,
} from '@/lib/frequency'

describe('frequency analysis', () => {
  it('returns empty analysis for empty text', () => {
    const result = analyzeWordFrequencies(
      '',
      DEFAULT_SETTINGS.filters,
      DEFAULT_SETTINGS.colors,
    )
    expect(result.totalTokens).toBe(0)
    expect(result.uniqueWords).toBe(0)
    expect(result.items).toEqual([])
  })

  it('calculates frequencies, ranks, percentages, and removes English stop words by default', () => {
    const text = 'Design and design with code, code, code in the browser!'
    const result = analyzeWordFrequencies(
      text,
      DEFAULT_SETTINGS.filters,
      DEFAULT_SETTINGS.colors,
    )

    expect(result.items.map((i) => [i.word, i.count, i.rank])).toEqual([
      ['code', 3, 1],
      ['design', 2, 2],
      ['browser', 1, 3],
    ])
    expect(result.items[0].percentage).toBeCloseTo(50, 1)
    expect(result.items[1].percentage).toBeCloseTo(33.33, 1)
    expect(result.items[2].percentage).toBeCloseTo(16.67, 1)
  })

  it('keeps stop words when removeStopWords is false', () => {
    const result = analyzeWordFrequencies(
      'the the cloud',
      { ...DEFAULT_SETTINGS.filters, removeStopWords: false },
      DEFAULT_SETTINGS.colors,
    )
    expect(result.items.map((i) => i.word)).toEqual(['the', 'cloud'])
  })

  it('applies minWordLength, minFrequency, and custom excluded words', () => {
    const text = 'ai ux code code design design design draft draft'
    const result = analyzeWordFrequencies(
      text,
      {
        ...DEFAULT_SETTINGS.filters,
        minWordLength: 4,
        minFrequency: 2,
        excludedWords: ['draft'],
      },
      DEFAULT_SETTINGS.colors,
    )
    expect(result.items.map((i) => i.word)).toEqual(['design', 'code'])
  })

  it('marks hidden words without removing them from the frequency table', () => {
    const result = analyzeWordFrequencies(
      'alpha alpha beta',
      DEFAULT_SETTINGS.filters,
      DEFAULT_SETTINGS.colors,
      ['alpha'],
    )
    expect(result.items[0]).toMatchObject({ word: 'alpha', hidden: true })
    expect(result.items[1]).toMatchObject({ word: 'beta', hidden: false })
  })

  it('respects maxInputLength truncation', () => {
    const text = 'alpha '.repeat(50) + 'omega '.repeat(50)
    const result = analyzeWordFrequencies(
      text,
      { ...DEFAULT_SETTINGS.filters, maxInputLength: 60 },
      DEFAULT_SETTINGS.colors,
    )
    expect(result.items.map((i) => i.word)).toEqual(['alpha'])
  })

  it('parses excluded words input with commas, semicolons, and newlines', () => {
    expect(parseExcludedWordsInput('foo, bar; Baz\nfoo\n  qux  ')).toEqual([
      'foo',
      'bar',
      'Baz',
      'qux',
    ])
  })
})

describe('computeFontSize', () => {
  it('scales linearly between minFontSize and maxFontSize', () => {
    expect(computeFontSize(1, 1, 10, 12, 96)).toBe(12)
    expect(computeFontSize(10, 1, 10, 12, 96)).toBe(96)
    expect(computeFontSize(5.5, 1, 10, 12, 96)).toBe(54)
  })

  it('returns midpoint size when all words have equal frequency', () => {
    expect(computeFontSize(3, 3, 3, 12, 96)).toBe(54)
  })

  it('guards against inverted min/max font sizes', () => {
    const size = computeFontSize(5, 1, 10, 80, 20)
    expect(size).toBeGreaterThanOrEqual(8)
  })
})
