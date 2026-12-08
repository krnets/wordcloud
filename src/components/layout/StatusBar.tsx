import { formatNumber } from '@/lib/utils'
import { useWordCloudStore } from '@/stores/useWordCloudStore'
import type { CloudStats } from '@/types/wordcloud'

interface StatusBarProps {
  stats: CloudStats
  isGenerating: boolean
}

export function StatusBar({ stats, isGenerating }: StatusBarProps) {
  const width = useWordCloudStore((s) => s.settings.layout.canvasWidth)
  const height = useWordCloudStore((s) => s.settings.layout.canvasHeight)

  return (
    <footer
      aria-label="Word cloud statistics"
      className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border bg-card px-3 py-1.5 text-xs text-muted-foreground sm:px-4"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span data-testid="stat-total-words">
          Total words:{' '}
          <strong className="font-medium text-foreground">
            {formatNumber(stats.totalWords)}
          </strong>
        </span>
        <span data-testid="stat-unique-words">
          Unique words:{' '}
          <strong className="font-medium text-foreground">
            {formatNumber(stats.uniqueWords)}
          </strong>
        </span>
        <span data-testid="stat-displayed-words">
          Displayed:{' '}
          <strong className="font-medium text-foreground">
            {formatNumber(stats.displayedWords)}
          </strong>
        </span>
      </div>

      <div className="flex items-center gap-x-4">
        <span data-testid="stat-resolution">
          Canvas:{' '}
          <strong className="font-medium text-foreground">
            {width} × {height} px
          </strong>
        </span>
        <span data-testid="stat-generation-time">
          Time:{' '}
          <strong className="font-medium text-foreground">
            {isGenerating ? 'Generating…' : `${stats.generationTimeMs} ms`}
          </strong>
        </span>
      </div>
    </footer>
  )
}
