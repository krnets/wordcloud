import { useState } from 'react'
import {
  Download,
  FileCode2,
  FileJson,
  FileSpreadsheet,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  exportCsvFile,
  exportPngFile,
  exportProjectJsonFile,
  exportSvgFile,
} from '@/lib/export'
import { useWordCloudStore } from '@/stores/useWordCloudStore'
import type {
  PlacedWord,
  PngScale,
  WordFrequencyItem,
} from '@/types/wordcloud'

interface ExportMenuProps {
  placedWords: PlacedWord[]
  frequencyItems: WordFrequencyItem[]
  onNotify: (message: string, type?: 'info' | 'error') => void
}

export function ExportMenu({
  placedWords,
  frequencyItems,
  onNotify,
}: ExportMenuProps) {
  const [exportingScale, setExportingScale] = useState<PngScale | null>(null)
  const sourceText = useWordCloudStore((s) => s.sourceText)
  const seed = useWordCloudStore((s) => s.seed)
  const theme = useWordCloudStore((s) => s.theme)
  const hiddenWords = useWordCloudStore((s) => s.hiddenWords)
  const settings = useWordCloudStore((s) => s.settings)

  const hasWords = placedWords.length > 0

  const handlePngExport = async (scale: PngScale) => {
    if (!hasWords) return
    setExportingScale(scale)
    try {
      await exportPngFile(placedWords, settings, scale)
      onNotify(
        `Exported PNG (${settings.layout.canvasWidth * scale} × ${settings.layout.canvasHeight * scale} px).`,
      )
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Failed to export PNG image.',
        'error',
      )
    } finally {
      setExportingScale(null)
    }
  }

  const handleSvgExport = () => {
    if (!hasWords) return
    exportSvgFile(placedWords, settings)
    onNotify('Exported SVG vector graphic.')
  }

  const handleCsvExport = () => {
    if (frequencyItems.length === 0) return
    exportCsvFile(frequencyItems)
    onNotify('Exported word frequency CSV.')
  }

  const handleJsonExport = () => {
    exportProjectJsonFile({
      sourceText,
      seed,
      theme,
      hiddenWords,
      settings,
    })
    onNotify('Exported WordCloud project JSON.')
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="default"
          size="sm"
          disabled={exportingScale !== null}
          aria-label="Export word cloud or project data"
        >
          {exportingScale !== null ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">Export</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Raster Image (PNG)</DropdownMenuLabel>
        <DropdownMenuItem
          disabled={!hasWords || exportingScale !== null}
          onSelect={() => handlePngExport(1)}
        >
          <ImageIcon className="h-4 w-4 text-muted-foreground" />
          <span>PNG — 1× ({settings.layout.canvasWidth}×{settings.layout.canvasHeight})</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!hasWords || exportingScale !== null}
          onSelect={() => handlePngExport(2)}
        >
          <ImageIcon className="h-4 w-4 text-muted-foreground" />
          <span>PNG — 2× ({settings.layout.canvasWidth * 2}×{settings.layout.canvasHeight * 2})</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!hasWords || exportingScale !== null}
          onSelect={() => handlePngExport(4)}
        >
          <ImageIcon className="h-4 w-4 text-muted-foreground" />
          <span>PNG — 4× ({settings.layout.canvasWidth * 4}×{settings.layout.canvasHeight * 4})</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        <DropdownMenuLabel>Vector &amp; Data</DropdownMenuLabel>
        <DropdownMenuItem disabled={!hasWords} onSelect={handleSvgExport}>
          <FileCode2 className="h-4 w-4 text-muted-foreground" />
          <span>SVG Vector Image</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={frequencyItems.length === 0}
          onSelect={handleCsvExport}
        >
          <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
          <span>CSV Frequency Table</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={handleJsonExport}>
          <FileJson className="h-4 w-4 text-muted-foreground" />
          <span>JSON Project File</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
