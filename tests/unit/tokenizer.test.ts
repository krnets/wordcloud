import { describe, expect, it } from 'vitest'
import {
  countCharacters,
  countWords,
  normalizeText,
  tokenizeText,
} from '@/lib/tokenizer'

describe('tokenizer', () => {
  it('handles empty and whitespace-only input', () => {
    expect(normalizeText('')).toBe('')
    expect(tokenizeText('')).toEqual([])
    expect(tokenizeText('   \n\t  ')).toEqual([])
    expect(countWords('')).toBe(0)
    expect(countCharacters('')).toBe(0)
  })

  it('strips punctuation and normalizes letter casing by default', () => {
    const tokens = tokenizeText('Hello, World! Design... "ENGINEER" (test).')
    expect(tokens).toEqual(['hello', 'world', 'design', 'engineer', 'test'])
  })

  it('preserves letter casing when caseSensitive is enabled', () => {
    const tokens = tokenizeText('React react TypeScript', {
      caseSensitive: true,
    })
    expect(tokens).toEqual(['React', 'react', 'TypeScript'])
  })

  it('preserves internal hyphens and apostrophes', () => {
    const tokens = tokenizeText("Client-side apps don’t need servers.")
    expect(tokens).toEqual(['client-side', 'apps', "don't", 'need', 'servers'])
  })

  it('excludes pure numbers by default and includes them when enabled', () => {
    const text = 'Release 2026 version 42 includes web3 and 100 improvements'
    expect(tokenizeText(text, { includeNumbers: false })).toEqual([
      'release',
      'version',
      'includes',
      'web3',
      'and',
      'improvements',
    ])
    expect(tokenizeText(text, { includeNumbers: true })).toEqual([
      'release',
      '2026',
      'version',
      '42',
      'includes',
      'web3',
      'and',
      '100',
      'improvements',
    ])
  })

  it('supports Unicode scripts including accents, Cyrillic, Greek, and CJK', () => {
    const text = 'Café naïve résumé Привет мир Αθήνα 東京 🚀'
    const tokens = tokenizeText(text)
    expect(tokens).toEqual([
      'café',
      'naïve',
      'résumé',
      'привет',
      'мир',
      'αθήνα',
      '東京',
    ])
  })

  it('counts words and characters accurately', () => {
    const text = 'Design, build & ship!'
    expect(countWords(text)).toBe(3)
    expect(countCharacters(text)).toBe(text.length)
  })
})
