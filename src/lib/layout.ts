import cloud from 'd3-cloud'
import { computeFontSize } from '@/lib/frequency'
import { createSeededRandom } from '@/lib/palettes'
import type {
  FontFamilyOption,
  PlacedWord,
  RotationMode,
  WordCloudSettings,
  WordFrequencyItem,
} from '@/types/wordcloud'

interface CloudInputDatum extends cloud.Word {
  text: string
  count: number
  percentage: number
  color: string
  size: number
}

export interface LayoutResult {
  words: PlacedWord[]
  generationTimeMs: number
}

export function getFontFamilyStack(fontFamily: FontFamilyOption): string {
  switch (fontFamily) {
    case 'Inter':
      return "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    case 'Space Grotesk':
      return "'Space Grotesk', 'Inter', system-ui, sans-serif"
    case 'Merriweather':
      return "'Merriweather', Georgia, 'Times New Roman', serif"
    case 'Playfair Display':
      return "'Playfair Display', Georgia, serif"
    case 'JetBrains Mono':
      return "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    case 'system-ui':
    default:
      return "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
  }
}

export function pickWordRotation(
  mode: RotationMode,
  angle: number,
  rng: () => number,
): number {
  const safeAngle = Math.max(0, Math.min(90, Math.round(angle)))
  switch (mode) {
    case 'horizontal':
      return 0
    case 'orthogonal':
      return rng() < 0.7 ? 0 : safeAngle
    case 'multi': {
      const half = Math.round(safeAngle / 2)
      const choices = [-safeAngle, -half, 0, half, safeAngle]
      return choices[Math.floor(rng() * choices.length)]
    }
    case 'random':
      return Math.round((rng() * 2 - 1) * safeAngle)
    default:
      return 0
  }
}

export function generateWordCloudLayout(
  items: WordFrequencyItem[],
  settings: WordCloudSettings,
  seed: number,
  signal?: AbortSignal,
): Promise<LayoutResult> {
  const start = performance.now()

  const visibleItems = items
    .filter((item) => !item.hidden)
    .slice(0, settings.layout.maxWords)

  if (visibleItems.length === 0) {
    return Promise.resolve({
      words: [],
      generationTimeMs: Math.round(performance.now() - start),
    })
  }

  const counts = visibleItems.map((i) => i.count)
  const minCount = Math.min(...counts)
  const maxCount = Math.max(...counts)

  const layoutRng = createSeededRandom(seed)
  const rotationRng = createSeededRandom(seed ^ 0x5f3759df)
  const fontStack = getFontFamilyStack(settings.typography.fontFamily)

  const inputWords: CloudInputDatum[] = visibleItems.map((item) => ({
    text: item.word,
    count: item.count,
    percentage: item.percentage,
    color: item.color,
    size: computeFontSize(
      item.count,
      minCount,
      maxCount,
      settings.typography.minFontSize,
      settings.typography.maxFontSize,
    ),
  }))

  return new Promise<LayoutResult>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Layout generation aborted', 'AbortError'))
      return
    }

    let settled = false

    const layout = cloud<CloudInputDatum>()
      .size([settings.layout.canvasWidth, settings.layout.canvasHeight])
      .words(inputWords)
      .padding(settings.typography.wordPadding)
      .font(fontStack)
      .fontWeight(settings.typography.fontWeight)
      .fontSize((d) => d.size)
      .rotate(() =>
        pickWordRotation(
          settings.layout.rotationMode,
          settings.layout.rotationAngle,
          rotationRng,
        ),
      )
      .spiral(settings.layout.spiral)
      .random(layoutRng)
      .timeInterval(20)
      .on('end', (placed: CloudInputDatum[]) => {
        if (settled) return
        settled = true
        signal?.removeEventListener('abort', onAbort)

        const words: PlacedWord[] = placed
          .filter(
            (w) =>
              typeof w.x === 'number' &&
              typeof w.y === 'number' &&
              Number.isFinite(w.x) &&
              Number.isFinite(w.y),
          )
          .map((w) => ({
            text: w.text,
            count: w.count,
            percentage: w.percentage,
            size: w.size,
            x: Math.round(w.x ?? 0),
            y: Math.round(w.y ?? 0),
            rotate: w.rotate ?? 0,
            font: settings.typography.fontFamily,
            weight: settings.typography.fontWeight,
            color: w.color,
          }))

        resolve({
          words,
          generationTimeMs: Math.max(1, Math.round(performance.now() - start)),
        })
      })

    const onAbort = () => {
      if (settled) return
      settled = true
      layout.stop()
      reject(new DOMException('Layout generation aborted', 'AbortError'))
    }

    signal?.addEventListener('abort', onAbort, { once: true })

    try {
      layout.start()
    } catch (error) {
      if (!settled) {
        settled = true
        signal?.removeEventListener('abort', onAbort)
        reject(error)
      }
    }
  })
}
