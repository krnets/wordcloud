import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, Eye, EyeOff, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { useWordCloudStore } from '@/stores/useWordCloudStore'
import type { WordFrequencyItem } from '@/types/wordcloud'

interface WordFrequencyTableProps {
  items: WordFrequencyItem[]
}

type SortKey = 'rank' | 'word' | 'count' | 'percentage'
type SortDir = 'asc' | 'desc'

export function WordFrequencyTable({ items }: WordFrequencyTableProps) {
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('rank')
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  const hoveredWord = useWordCloudStore((s) => s.hoveredWord)
  const caseSensitive = useWordCloudStore((s) => s.settings.filters.caseSensitive)
  const setHoveredWord = useWordCloudStore((s) => s.setHoveredWord)
  const toggleHiddenWord = useWordCloudStore((s) => s.toggleHiddenWord)
  const showAllHiddenWords = useWordCloudStore((s) => s.showAllHiddenWords)

  const hiddenCount = useMemo(
    () => items.filter((i) => i.hidden).length,
    [items],
  )

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir(key === 'word' || key === 'rank' ? 'asc' : 'desc')
    }
  }

  const displayed = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = q
      ? items.filter((item) => item.word.toLowerCase().includes(q))
      : items

    return [...filtered].sort((a, b) => {
      let cmp = 0
      switch (sortKey) {
        case 'rank':
          cmp = a.rank - b.rank
          break
        case 'word':
          cmp = a.word.localeCompare(b.word)
          break
        case 'count':
          cmp = a.count - b.count
          break
        case 'percentage':
          cmp = a.percentage - b.percentage
          break
      }
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [items, query, sortKey, sortDir])

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown className="h-3 w-3 opacity-40" aria-hidden="true" />
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-primary" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3 w-3 text-primary" aria-hidden="true" />
    )
  }

  const ariaSort = (key: SortKey): 'ascending' | 'descending' | 'none' => {
    if (sortKey !== key) return 'none'
    return sortDir === 'asc' ? 'ascending' : 'descending'
  }

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-1.5">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter words..."
            aria-label="Filter frequency table"
            className="h-8 pl-8 text-xs"
          />
        </div>
        {hiddenCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={showAllHiddenWords}
            className="h-8 shrink-0 px-2 text-xs"
          >
            Show all ({hiddenCount})
          </Button>
        )}
      </div>

      {displayed.length === 0 ? (
        <p className="py-8 text-center text-xs text-muted-foreground">
          {items.length === 0
            ? 'No words analyzed yet.'
            : 'No matching words found.'}
        </p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border">
          <div className="max-h-[calc(100vh-16rem)] overflow-y-auto">
            <table
              data-testid="frequency-table"
              className="w-full border-collapse text-left text-xs"
            >
              <caption className="sr-only">
                Word frequency table with rank, frequency, percentage, assigned colour, and visibility controls
              </caption>
              <thead className="sticky top-0 z-10 border-b border-border bg-secondary/95 backdrop-blur-xs">
                <tr>
                  <th
                    scope="col"
                    aria-sort={ariaSort('rank')}
                    className="w-10 px-2 py-2 font-medium text-muted-foreground"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort('rank')}
                      className="inline-flex items-center gap-0.5 hover:text-foreground cursor-pointer"
                    >
                      #
                      {renderSortIcon('rank')}
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={ariaSort('word')}
                    className="px-2 py-2 font-medium text-muted-foreground"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort('word')}
                      className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                    >
                      Word
                      {renderSortIcon('word')}
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={ariaSort('count')}
                    className="px-2 py-2 text-right font-medium text-muted-foreground"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort('count')}
                      className="inline-flex items-center justify-end gap-0.5 hover:text-foreground cursor-pointer"
                    >
                      Freq
                      {renderSortIcon('count')}
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={ariaSort('percentage')}
                    className="px-2 py-2 text-right font-medium text-muted-foreground"
                  >
                    <button
                      type="button"
                      onClick={() => handleSort('percentage')}
                      className="inline-flex items-center justify-end gap-0.5 hover:text-foreground cursor-pointer"
                    >
                      %
                      {renderSortIcon('percentage')}
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="w-9 px-1.5 py-2 text-center font-medium text-muted-foreground"
                  >
                    <span className="sr-only">Visibility</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {displayed.map((item) => {
                  const isHighlighted =
                    hoveredWord !== null &&
                    (caseSensitive
                      ? item.word === hoveredWord
                      : item.word.toLowerCase() === hoveredWord.toLowerCase())

                  return (
                    <tr
                      key={item.word}
                      data-testid={`freq-row-${item.word}`}
                      data-highlighted={isHighlighted ? 'true' : 'false'}
                      onMouseEnter={() =>
                        !item.hidden && setHoveredWord(item.word)
                      }
                      onMouseLeave={() => setHoveredWord(null)}
                      className={cn(
                        'transition-colors',
                        isHighlighted
                          ? 'bg-accent text-accent-foreground'
                          : 'hover:bg-secondary/50',
                        item.hidden && 'opacity-50',
                      )}
                    >
                      <td className="px-2 py-1.5 font-mono text-[11px] text-muted-foreground">
                        {item.rank}
                      </td>
                      <td className="max-w-[115px] px-2 py-1.5">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/10"
                            style={{ backgroundColor: item.color }}
                            title={`Colour: ${item.color}`}
                            aria-label={`Colour ${item.color}`}
                          />
                          <span
                            className={cn(
                              'truncate font-medium',
                              item.hidden && 'line-through',
                            )}
                            title={item.word}
                          >
                            {item.word}
                          </span>
                        </div>
                      </td>
                      <td className="px-2 py-1.5 text-right font-mono">
                        {item.count}
                      </td>
                      <td className="px-2 py-1.5 text-right font-mono text-muted-foreground">
                        {item.percentage.toFixed(1)}%
                      </td>
                      <td className="px-1 py-1 text-center">
                        <button
                          type="button"
                          onClick={() => toggleHiddenWord(item.word)}
                          aria-label={
                            item.hidden
                              ? `Show "${item.word}" in cloud`
                              : `Hide "${item.word}" from cloud`
                          }
                          aria-pressed={item.hidden}
                          title={
                            item.hidden
                              ? 'Show word in cloud'
                              : 'Hide word from cloud'
                          }
                          className="inline-flex h-6 w-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
                        >
                          {item.hidden ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
