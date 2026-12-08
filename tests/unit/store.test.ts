import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_SEED, DEFAULT_SETTINGS } from '@/constants/defaults'
import { useWordCloudStore } from '@/stores/useWordCloudStore'

describe('useWordCloudStore', () => {
  beforeEach(() => {
    useWordCloudStore.getState().clearStoredData()
  })

  it('updates text and enforces maxInputLength', () => {
    const store = useWordCloudStore.getState()
    store.updateFilters({ maxInputLength: 10 })
    store.setSourceText('1234567890abcdef')
    expect(useWordCloudStore.getState().sourceText).toBe('1234567890')
  })

  it('toggles hidden words and reveals all hidden words', () => {
    const store = useWordCloudStore.getState()
    store.toggleHiddenWord('Design')
    expect(useWordCloudStore.getState().hiddenWords).toEqual(['design'])

    store.toggleHiddenWord('design')
    expect(useWordCloudStore.getState().hiddenWords).toEqual([])

    store.toggleHiddenWord('alpha')
    store.toggleHiddenWord('beta')
    store.showAllHiddenWords()
    expect(useWordCloudStore.getState().hiddenWords).toEqual([])
  })

  it('adds and removes custom excluded words without duplicates', () => {
    const store = useWordCloudStore.getState()
    store.addExcludedWord('draft')
    store.addExcludedWord('DRAFT')
    expect(useWordCloudStore.getState().settings.filters.excludedWords).toEqual([
      'draft',
    ])

    store.removeExcludedWord('draft')
    expect(useWordCloudStore.getState().settings.filters.excludedWords).toEqual(
      [],
    )
  })

  it('keeps minFontSize <= maxFontSize automatically', () => {
    const store = useWordCloudStore.getState()
    store.updateTypography({ minFontSize: 80, maxFontSize: 96 })
    store.updateTypography({ maxFontSize: 40 })
    expect(useWordCloudStore.getState().settings.typography.minFontSize).toBe(40)
    expect(useWordCloudStore.getState().settings.typography.maxFontSize).toBe(40)
  })

  it('resets customization settings to defaults', () => {
    const store = useWordCloudStore.getState()
    store.updateColors({ paletteId: 'sunset', transparentBackground: false })
    store.setTheme('dark')
    store.setSeed(999)

    store.resetToDefaults()
    const next = useWordCloudStore.getState()
    expect(next.seed).toBe(DEFAULT_SEED)
    expect(next.theme).toBe('system')
    expect(next.settings).toEqual(DEFAULT_SETTINGS)
  })
})
