import { useEffect, useMemo, useRef, useState } from 'react'
import { analyzeWordFrequencies } from '@/lib/frequency'
import { generateWordCloudLayout } from '@/lib/layout'
import { useWordCloudStore } from '@/stores/useWordCloudStore'
import type {
  CloudStats,
  PlacedWord,
  WordFrequencyItem,
} from '@/types/wordcloud'

export interface UseWordCloudResult {
  frequencyItems: WordFrequencyItem[]
  placedWords: PlacedWord[]
  stats: CloudStats
  isGenerating: boolean
  error: string | null
}

const DEBOUNCE_MS = 160

export function useWordCloud(): UseWordCloudResult {
  const sourceText = useWordCloudStore((s) => s.sourceText)
  const seed = useWordCloudStore((s) => s.seed)
  const hiddenWords = useWordCloudStore((s) => s.hiddenWords)
  const settings = useWordCloudStore((s) => s.settings)
  const generationTrigger = useWordCloudStore((s) => s.generationTrigger)

  const analysis = useMemo(
    () =>
      analyzeWordFrequencies(
        sourceText,
        settings.filters,
        settings.colors,
        hiddenWords,
        seed,
      ),
    [sourceText, settings.filters, settings.colors, hiddenWords, seed],
  )

  const [placedWords, setPlacedWords] = useState<PlacedWord[]>([])
  const [generationTimeMs, setGenerationTimeMs] = useState<number>(0)
  const [isGenerating, setIsGenerating] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const requestIdRef = useRef(0)

  useEffect(() => {
    const requestId = ++requestIdRef.current
    const controller = new AbortController()

    if (analysis.items.filter((i) => !i.hidden).length === 0) {
      setPlacedWords([])
      setGenerationTimeMs(0)
      setIsGenerating(false)
      setError(null)
      return () => controller.abort()
    }

    setIsGenerating(true)
    setError(null)

    const timer = window.setTimeout(async () => {
      try {
        if (typeof document !== 'undefined' && 'fonts' in document) {
          await document.fonts.ready
        }
        if (controller.signal.aborted || requestId !== requestIdRef.current) {
          return
        }

        const result = await generateWordCloudLayout(
          analysis.items,
          settings,
          seed,
          controller.signal,
        )

        if (controller.signal.aborted || requestId !== requestIdRef.current) {
          return
        }

        setPlacedWords(result.words)
        setGenerationTimeMs(result.generationTimeMs)
        setIsGenerating(false)
      } catch (err) {
        if (
          err instanceof DOMException &&
          err.name === 'AbortError'
        ) {
          return
        }
        if (requestId === requestIdRef.current) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to generate word cloud layout.',
          )
          setIsGenerating(false)
        }
      }
    }, DEBOUNCE_MS)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [
    analysis.items,
    settings,
    seed,
    generationTrigger,
  ])

  const stats: CloudStats = useMemo(
    () => ({
      totalWords: analysis.totalTokens,
      uniqueWords: analysis.uniqueWords,
      displayedWords: placedWords.length,
      generationTimeMs,
    }),
    [analysis.totalTokens, analysis.uniqueWords, placedWords.length, generationTimeMs],
  )

  return {
    frequencyItems: analysis.items,
    placedWords,
    stats,
    isGenerating,
    error,
  }
}
