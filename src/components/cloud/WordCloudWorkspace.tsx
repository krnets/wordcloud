import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  CloudOff,
  Loader2,
  Maximize,
  Minimize,
  RefreshCw,
  Scan,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { getFontFamilyStack } from '@/lib/layout'
import { cn } from '@/lib/utils'
import { useWordCloudStore } from '@/stores/useWordCloudStore'
import type { PlacedWord } from '@/types/wordcloud'

interface WordCloudWorkspaceProps {
  placedWords: PlacedWord[]
  isGenerating: boolean
  error: string | null
  hasSourceText: boolean
}

const MIN_ZOOM = 25
const MAX_ZOOM = 250
const ZOOM_STEP = 25

export function WordCloudWorkspace({
  placedWords,
  isGenerating,
  error,
  hasSourceText,
}: WordCloudWorkspaceProps) {
  const [zoom, setZoom] = useState(100)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const viewportRef = useRef<HTMLDivElement>(null)

  const settings = useWordCloudStore((s) => s.settings)
  const hoveredWord = useWordCloudStore((s) => s.hoveredWord)
  const setHoveredWord = useWordCloudStore((s) => s.setHoveredWord)
  const regenerateSeed = useWordCloudStore((s) => s.regenerateSeed)
  const loadSampleText = useWordCloudStore((s) => s.loadSampleText)
  const showAllHiddenWords = useWordCloudStore((s) => s.showAllHiddenWords)
  const hiddenWords = useWordCloudStore((s) => s.hiddenWords)

  const { canvasWidth, canvasHeight } = settings.layout
  const { transparentBackground, backgroundColor } = settings.colors
  const fontStack = getFontFamilyStack(settings.typography.fontFamily)

  const handleZoomIn = useCallback(
    () => setZoom((z) => Math.min(MAX_ZOOM, z + ZOOM_STEP)),
    [],
  )
  const handleZoomOut = useCallback(
    () => setZoom((z) => Math.max(MIN_ZOOM, z - ZOOM_STEP)),
    [],
  )
  const handleFitToView = useCallback(() => {
    setZoom(100)
    if (viewportRef.current) {
      viewportRef.current.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
    }
  }, [])

  useEffect(() => {
    if (!isFullscreen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isFullscreen])

  const activeHoveredItem = hoveredWord
    ? placedWords.find(
        (w) =>
          (settings.filters.caseSensitive
            ? w.text === hoveredWord
            : w.text.toLowerCase() === hoveredWord.toLowerCase()),
      )
    : undefined

  return (
    <main
      aria-label="Word cloud preview workspace"
      className={cn(
        'relative flex flex-1 flex-col overflow-hidden bg-background',
        isFullscreen && 'fixed inset-0 z-50 bg-background',
      )}
    >
      {/* Workspace Toolbar */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-card/80 px-3 py-2 backdrop-blur-xs">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Preview
          </span>
          {isGenerating && (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground"
            >
              <Loader2 className="h-3 w-3 animate-spin" />
              Generating…
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <div
            role="group"
            aria-label="Zoom controls"
            className="inline-flex items-center rounded-md border border-border bg-card"
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleZoomOut}
                  disabled={zoom <= MIN_ZOOM}
                  aria-label="Zoom out"
                  className="h-7 w-7 rounded-none rounded-l-md"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Zoom out</TooltipContent>
            </Tooltip>

            <span
              data-testid="zoom-level"
              className="min-w-[3rem] px-1.5 text-center text-xs font-mono text-foreground select-none"
            >
              {zoom}%
            </span>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleZoomIn}
                  disabled={zoom >= MAX_ZOOM}
                  aria-label="Zoom in"
                  className="h-7 w-7 rounded-none rounded-r-md"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Zoom in</TooltipContent>
            </Tooltip>
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={handleFitToView}
                aria-label="Fit to view"
                className="h-7 w-7"
              >
                <Scan className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Fit to view (100%)</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={regenerateSeed}
                disabled={!hasSourceText || isGenerating}
                className="h-7 px-2.5 text-xs"
              >
                <RefreshCw
                  className={cn('h-3.5 w-3.5', isGenerating && 'animate-spin')}
                />
                <span className="hidden sm:inline">Regenerate</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Generate a new randomized layout</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setIsFullscreen((v) => !v)}
                aria-label={
                  isFullscreen ? 'Exit fullscreen preview' : 'Enter fullscreen preview'
                }
                aria-pressed={isFullscreen}
                className="h-7 w-7"
              >
                {isFullscreen ? (
                  <Minimize className="h-3.5 w-3.5" />
                ) : (
                  <Maximize className="h-3.5 w-3.5" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen preview'}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div
        ref={viewportRef}
        className="relative flex flex-1 items-center justify-center overflow-auto p-4 sm:p-6"
      >
        {error ? (
          <div
            role="alert"
            className="flex max-w-md flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-card p-6 text-center shadow-xs"
          >
            <AlertCircle className="h-8 w-8 text-destructive" />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-foreground">
                Layout generation error
              </h3>
              <p className="text-xs text-muted-foreground">{error}</p>
            </div>
            <Button size="sm" variant="outline" onClick={regenerateSeed}>
              Try Again
            </Button>
          </div>
        ) : placedWords.length === 0 && !isGenerating ? (
          <div
            data-testid="empty-cloud-state"
            className="flex max-w-sm flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card/70 p-8 text-center"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-muted-foreground">
              <CloudOff className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-foreground">
                {hasSourceText
                  ? 'No words match your current filters'
                  : 'Your word cloud canvas is ready'}
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {hasSourceText
                  ? 'Try lowering minimum word length or frequency, disabling stop words, or revealing hidden words.'
                  : 'Paste text into the editor, upload a .txt or .md file, or start with a curated sample.'}
              </p>
            </div>
            {!hasSourceText ? (
              <Button size="sm" onClick={() => loadSampleText()}>
                <Sparkles className="h-4 w-4" />
                Load Sample Text
              </Button>
            ) : hiddenWords.length > 0 ? (
              <Button size="sm" variant="outline" onClick={showAllHiddenWords}>
                Show {hiddenWords.length} Hidden{' '}
                {hiddenWords.length === 1 ? 'Word' : 'Words'}
              </Button>
            ) : null}
          </div>
        ) : (
          <div
            className={cn(
              'relative shrink-0 overflow-hidden rounded-xl border border-border shadow-sm transition-shadow',
              transparentBackground && 'checkerboard-bg',
            )}
            style={{
              width: zoom === 100 ? '100%' : `${zoom}%`,
              maxWidth:
                zoom === 100
                  ? `min(100%, calc((100vh - 11rem) * ${canvasWidth / canvasHeight}))`
                  : undefined,
              aspectRatio: `${canvasWidth} / ${canvasHeight}`,
              backgroundColor: transparentBackground
                ? undefined
                : backgroundColor,
            }}
          >
            <svg
              data-testid="wordcloud-svg"
              xmlns="http://www.w3.org/2000/svg"
              viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
              className="block h-full w-full select-none"
              role="img"
              aria-label={`Word cloud containing ${placedWords.length} words`}
              onMouseLeave={() => setHoveredWord(null)}
            >
              {!transparentBackground && (
                <rect
                  width={canvasWidth}
                  height={canvasHeight}
                  fill={backgroundColor}
                />
              )}
              <g transform={`translate(${canvasWidth / 2}, ${canvasHeight / 2})`}>
                {placedWords.map((word) => {
                  const isMatch =
                    hoveredWord !== null &&
                    (settings.filters.caseSensitive
                      ? word.text === hoveredWord
                      : word.text.toLowerCase() === hoveredWord.toLowerCase())
                  const isDimmed = hoveredWord !== null && !isMatch

                  return (
                    <text
                      key={word.text}
                      data-word={word.text}
                      data-frequency={word.count}
                      textAnchor="middle"
                      fontFamily={fontStack}
                      fontWeight={word.weight}
                      fontSize={word.size}
                      fill={word.color}
                      transform={
                        word.rotate !== 0
                          ? `translate(${word.x}, ${word.y}) rotate(${word.rotate})`
                          : `translate(${word.x}, ${word.y})`
                      }
                      style={{
                        opacity: isDimmed ? 0.3 : 1,
                        transition: 'opacity 140ms ease',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={() => setHoveredWord(word.text)}
                      onMouseLeave={() => setHoveredWord(null)}
                    >
                      {word.text}
                    </text>
                  )
                })}
              </g>
            </svg>

            {isGenerating && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background/35 backdrop-blur-[1px]"
              >
                <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground shadow-md">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  <span>Calculating layout…</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Hovered word inspector pill */}
        {activeHoveredItem && (
          <div
            data-testid="word-hover-pill"
            className="pointer-events-none fixed bottom-10 left-1/2 z-40 -translate-x-1/2 rounded-full border border-border bg-popover/95 px-3 py-1 text-xs text-popover-foreground shadow-md backdrop-blur-xs"
          >
            <span
              className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle"
              style={{ backgroundColor: activeHoveredItem.color }}
            />
            <strong className="font-semibold">{activeHoveredItem.text}</strong>
            <span className="mx-1.5 text-muted-foreground">·</span>
            <span>
              {activeHoveredItem.count}{' '}
              {activeHoveredItem.count === 1 ? 'occurrence' : 'occurrences'}
            </span>
            <span className="mx-1.5 text-muted-foreground">·</span>
            <span className="font-mono text-muted-foreground">
              {activeHoveredItem.percentage.toFixed(1)}%
            </span>
          </div>
        )}
      </div>
    </main>
  )
}
