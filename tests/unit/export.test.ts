import { describe, expect, it } from 'vitest'
import { DEFAULT_SEED, DEFAULT_SETTINGS } from '@/constants/defaults'
import {
  buildCsv,
  buildProjectJson,
  buildStandaloneSvg,
  escapeXml,
} from '@/lib/export'
import { validateProjectFile } from '@/lib/validation'
import type { PlacedWord, WordFrequencyItem } from '@/types/wordcloud'

const samplePlaced: PlacedWord[] = [
  {
    text: 'Design',
    count: 5,
    percentage: 50,
    size: 72,
    x: 0,
    y: 0,
    rotate: 0,
    font: 'Inter',
    weight: 700,
    color: '#0284C7',
  },
  {
    text: '<script>alert("x")</script>',
    count: 2,
    percentage: 20,
    size: 36,
    x: 40,
    y: -30,
    rotate: 90,
    font: 'Inter',
    weight: 600,
    color: '#0D9488',
  },
]

describe('export utilities', () => {
  it('escapes XML special characters to prevent SVG injection', () => {
    expect(escapeXml('<tag attr="1">&\'</tag>')).toBe(
      '&lt;tag attr=&quot;1&quot;&gt;&amp;&apos;&lt;/tag&gt;',
    )
  })

  it('generates valid standalone SVG without watermarks', () => {
    const svg = buildStandaloneSvg(samplePlaced, DEFAULT_SETTINGS)
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"')
    expect(svg).toContain('viewBox="0 0 1200 800"')
    expect(svg).toContain('>Design</text>')
    expect(svg).toContain('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;')
    expect(svg).not.toContain('<script>')
    expect(svg).not.toContain('<rect') // transparent background by default
  })

  it('includes background rect when transparentBackground is disabled', () => {
    const svg = buildStandaloneSvg(samplePlaced, {
      ...DEFAULT_SETTINGS,
      colors: {
        ...DEFAULT_SETTINGS.colors,
        transparentBackground: false,
        backgroundColor: '#0F172A',
      },
    })
    expect(svg).toContain('<rect width="1200" height="800" fill="#0F172A" />')
  })

  it('generates RFC 4180 CSV data for frequency items', () => {
    const items: WordFrequencyItem[] = [
      {
        rank: 1,
        word: 'design',
        count: 5,
        percentage: 62.5,
        color: '#0369A1',
        hidden: false,
      },
      {
        rank: 2,
        word: 'a, "quoted"',
        count: 3,
        percentage: 37.5,
        color: '#0284C7',
        hidden: true,
      },
    ]

    const csv = buildCsv(items)
    const lines = csv.split('\n')
    expect(lines[0]).toBe('Rank,Word,Frequency,Percentage,Color,Visible')
    expect(lines[1]).toBe('1,design,5,62.50%,#0369A1,Yes')
    expect(lines[2]).toBe('2,"a, ""quoted""",3,37.50%,#0284C7,No')
  })

  it('round-trips JSON project export through validation cleanly', () => {
    const json = buildProjectJson({
      sourceText: 'Design and engineering',
      seed: DEFAULT_SEED,
      theme: 'dark',
      hiddenWords: ['engineering'],
      settings: DEFAULT_SETTINGS,
    })

    const parsed: unknown = JSON.parse(json)
    const result = validateProjectFile(parsed)
    expect(result.valid).toBe(true)
    expect(result.data?.sourceText).toBe('Design and engineering')
    expect(result.data?.hiddenWords).toEqual(['engineering'])
  })
})
