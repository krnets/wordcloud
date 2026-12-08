import { getFontFamilyStack } from '@/lib/layout'
import type {
  PlacedWord,
  PngScale,
  ProjectFile,
  ThemeMode,
  WordCloudSettings,
  WordFrequencyItem,
} from '@/types/wordcloud'

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function buildStandaloneSvg(
  words: PlacedWord[],
  settings: WordCloudSettings,
): string {
  const { canvasWidth: width, canvasHeight: height } = settings.layout
  const { transparentBackground, backgroundColor } = settings.colors
  const fontStack = getFontFamilyStack(settings.typography.fontFamily)

  const backgroundRect = transparentBackground
    ? ''
    : `  <rect width="${width}" height="${height}" fill="${escapeXml(backgroundColor)}" />\n`

  const textNodes = words
    .map((word) => {
      const transform =
        word.rotate !== 0
          ? `translate(${word.x}, ${word.y}) rotate(${word.rotate})`
          : `translate(${word.x}, ${word.y})`
      return `    <text text-anchor="middle" font-family="${escapeXml(fontStack)}" font-weight="${word.weight}" font-size="${word.size}px" fill="${escapeXml(word.color)}" transform="${transform}">${escapeXml(word.text)}</text>`
    })
    .join('\n')

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Generated Word Cloud">`,
    backgroundRect +
      `  <g transform="translate(${width / 2}, ${height / 2})">\n${textNodes}\n  </g>`,
    `</svg>`,
  ].join('\n')
}

export function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function buildCsv(items: WordFrequencyItem[]): string {
  const header = ['Rank', 'Word', 'Frequency', 'Percentage', 'Color', 'Visible']
  const rows = items.map((item) => [
    item.rank,
    item.word,
    item.count,
    `${item.percentage.toFixed(2)}%`,
    item.color,
    item.hidden ? 'No' : 'Yes',
  ])

  return [header, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n')
}

export function buildProjectJson(params: {
  sourceText: string
  seed: number
  theme: ThemeMode
  hiddenWords: string[]
  settings: WordCloudSettings
}): string {
  const payload: ProjectFile = {
    version: 1,
    app: 'WordCloud',
    exportedAt: new Date().toISOString(),
    sourceText: params.sourceText,
    seed: params.seed,
    theme: params.theme,
    hiddenWords: params.hiddenWords,
    settings: params.settings,
  }
  return JSON.stringify(payload, null, 2)
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function exportSvgFile(
  words: PlacedWord[],
  settings: WordCloudSettings,
  filename = 'wordcloud.svg',
): void {
  const svg = buildStandaloneSvg(words, settings)
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  downloadBlob(blob, filename)
}

export function exportCsvFile(
  items: WordFrequencyItem[],
  filename = 'wordcloud-frequencies.csv',
): void {
  const csv = buildCsv(items)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  downloadBlob(blob, filename)
}

export function exportProjectJsonFile(
  params: {
    sourceText: string
    seed: number
    theme: ThemeMode
    hiddenWords: string[]
    settings: WordCloudSettings
  },
  filename = 'wordcloud-project.json',
): void {
  const json = buildProjectJson(params)
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
  downloadBlob(blob, filename)
}

/**
 * Rasterizes the SVG word cloud onto a high-DPI HTML5 canvas and exports a PNG.
 */
export async function rasterizeSvgToPngBlob(
  words: PlacedWord[],
  settings: WordCloudSettings,
  scale: PngScale = 2,
): Promise<Blob> {
  const { canvasWidth: width, canvasHeight: height } = settings.layout
  const svgString = buildStandaloneSvg(words, settings)
  const svgBlob = new Blob([svgString], {
    type: 'image/svg+xml;charset=utf-8',
  })
  const svgUrl = URL.createObjectURL(svgBlob)

  try {
    if (typeof document !== 'undefined' && 'fonts' in document) {
      await document.fonts.ready
    }

    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () =>
        reject(new Error('Failed to load SVG into image for PNG export.'))
      img.src = svgUrl
    })

    const canvas = document.createElement('canvas')
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context for PNG export.')
    }

    ctx.scale(scale, scale)
    ctx.drawImage(image, 0, 0, width, height)

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    )
    if (!pngBlob) {
      throw new Error('Browser failed to encode PNG image.')
    }
    return pngBlob
  } finally {
    URL.revokeObjectURL(svgUrl)
  }
}

export async function exportPngFile(
  words: PlacedWord[],
  settings: WordCloudSettings,
  scale: PngScale = 2,
  filename?: string,
): Promise<void> {
  const blob = await rasterizeSvgToPngBlob(words, settings, scale)
  const targetName = filename ?? `wordcloud-${scale}x.png`
  downloadBlob(blob, targetName)
}
