import { useRef, useState } from 'react'
import {
  FileText,
  Filter,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { SettingHint } from '@/components/ui/setting-hint'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { SAMPLE_TEXTS } from '@/constants/defaults'
import { parseExcludedWordsInput } from '@/lib/frequency'
import { countCharacters, countWords } from '@/lib/tokenizer'
import { formatNumber } from '@/lib/utils'
import { validateTextUploadFile } from '@/lib/validation'
import { useWordCloudStore } from '@/stores/useWordCloudStore'

interface SourceEditorSidebarProps {
  onNotify: (message: string, type?: 'info' | 'error') => void
}

export function SourceEditorSidebar({ onNotify }: SourceEditorSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [excludeInput, setExcludeInput] = useState('')

  const sourceText = useWordCloudStore((s) => s.sourceText)
  const filters = useWordCloudStore((s) => s.settings.filters)
  const setSourceText = useWordCloudStore((s) => s.setSourceText)
  const loadSampleText = useWordCloudStore((s) => s.loadSampleText)
  const clearSourceText = useWordCloudStore((s) => s.clearSourceText)
  const updateFilters = useWordCloudStore((s) => s.updateFilters)
  const addExcludedWord = useWordCloudStore((s) => s.addExcludedWord)
  const removeExcludedWord = useWordCloudStore((s) => s.removeExcludedWord)
  const triggerGenerate = useWordCloudStore((s) => s.triggerGenerate)

  const charCount = countCharacters(sourceText)
  const wordCount = countWords(sourceText)
  const nearLimit = charCount >= filters.maxInputLength * 0.9

  const handleTextFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const validation = validateTextUploadFile(file.name, file.size)
    if (!validation.valid) {
      onNotify(validation.errors.join(' '), 'error')
      return
    }

    try {
      const content = await file.text()
      if (content.length > filters.maxInputLength) {
        setSourceText(content.slice(0, filters.maxInputLength))
        onNotify(
          `Loaded "${file.name}" (truncated to ${formatNumber(filters.maxInputLength)} characters).`,
        )
      } else {
        setSourceText(content)
        onNotify(`Loaded "${file.name}".`)
      }
    } catch {
      onNotify('Failed to read uploaded file.', 'error')
    }
  }

  const handleAddExcluded = () => {
    const parsed = parseExcludedWordsInput(excludeInput)
    if (parsed.length === 0) return
    for (const word of parsed) {
      addExcludedWord(word)
    }
    setExcludeInput('')
  }

  return (
    <aside
      aria-label="Source text and filtering"
      className="flex h-full flex-col bg-card"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2.5">
        <div className="flex items-center gap-1.5 shrink-0">
          <FileText className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
          <h2 className="whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-foreground">
            Source Text
          </h2>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,text/plain,text/markdown"
            className="sr-only"
            aria-label="Upload text or markdown file"
            onChange={handleTextFileUpload}
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="h-7 gap-1 px-1.5 text-xs"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 px-1.5 text-xs">
                Sample
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {SAMPLE_TEXTS.map((sample) => (
                <DropdownMenuItem
                  key={sample.id}
                  onSelect={() => {
                    loadSampleText(sample.id)
                    onNotify(`Loaded "${sample.label}" sample text.`)
                  }}
                >
                  {sample.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="icon"
            onClick={clearSourceText}
            disabled={sourceText.length === 0}
            aria-label="Clear source text"
            title="Clear source text"
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="source-text-input" className="sr-only">
            Enter or paste text to generate a word cloud
          </Label>
          <Textarea
            id="source-text-input"
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            maxLength={filters.maxInputLength}
            placeholder="Paste or type your text here, or upload a .txt / .md file..."
            className="min-h-[168px] resize-y text-xs leading-relaxed"
          />
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span data-testid="editor-word-count">
              {formatNumber(wordCount)} {wordCount === 1 ? 'word' : 'words'}
            </span>
            <span
              data-testid="editor-char-count"
              className={nearLimit ? 'font-medium text-destructive' : undefined}
            >
              {formatNumber(charCount)} / {formatNumber(filters.maxInputLength)} chars
            </span>
          </div>
        </div>

        <Button
          onClick={triggerGenerate}
          disabled={sourceText.trim().length === 0}
          className="w-full"
          size="sm"
        >
          <Sparkles className="h-4 w-4" />
          Generate Word Cloud
        </Button>

        <Separator />

        <section aria-labelledby="text-filters-heading" className="space-y-3.5">
          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <h3
              id="text-filters-heading"
              className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Text Filters
            </h3>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Label htmlFor="filter-stopwords">Remove stop words</Label>
                <SettingHint
                  text="Automatically omits common English filler words like 'the', 'and', 'with', and 'from'."
                  label="About stop word removal"
                />
              </div>
              <Switch
                id="filter-stopwords"
                checked={filters.removeStopWords}
                onCheckedChange={(checked) =>
                  updateFilters({ removeStopWords: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Label htmlFor="filter-case">Case sensitive</Label>
                <SettingHint
                  text="When off, 'Design' and 'design' are merged together. Turn on to count them separately."
                  label="About case sensitivity"
                />
              </div>
              <Switch
                id="filter-case"
                checked={filters.caseSensitive}
                onCheckedChange={(checked) =>
                  updateFilters({ caseSensitive: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="filter-numbers">Include numbers</Label>
              <Switch
                id="filter-numbers"
                checked={filters.includeNumbers}
                onCheckedChange={(checked) =>
                  updateFilters({ includeNumbers: checked })
                }
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="min-word-length">Minimum word length</Label>
              <span className="text-xs font-mono text-muted-foreground">
                {filters.minWordLength} chars
              </span>
            </div>
            <Slider
              id="min-word-length"
              aria-label="Minimum word length"
              min={1}
              max={12}
              step={1}
              value={[filters.minWordLength]}
              onValueChange={([value]) =>
                updateFilters({ minWordLength: value })
              }
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="min-frequency">Minimum frequency</Label>
              <span className="text-xs font-mono text-muted-foreground">
                {filters.minFrequency}×
              </span>
            </div>
            <Slider
              id="min-frequency"
              aria-label="Minimum word frequency"
              min={1}
              max={15}
              step={1}
              value={[filters.minFrequency]}
              onValueChange={([value]) =>
                updateFilters({ minFrequency: value })
              }
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <Label htmlFor="exclude-words-input">Custom excluded words</Label>
              <SettingHint
                text="Exclude specific words from frequency analysis. Separate multiple words with commas."
                label="About custom excluded words"
              />
            </div>
            <div className="flex gap-1.5">
              <Input
                id="exclude-words-input"
                value={excludeInput}
                onChange={(e) => setExcludeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddExcluded()
                  }
                }}
                placeholder="e.g. draft, todo"
                className="text-xs"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={handleAddExcluded}
                aria-label="Add excluded word"
                disabled={!excludeInput.trim()}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>

            {filters.excludedWords.length > 0 && (
              <div
                className="flex flex-wrap gap-1.5 pt-1"
                aria-label="Excluded words list"
              >
                {filters.excludedWords.map((word) => (
                  <span
                    key={word}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                  >
                    <span>{word}</span>
                    <button
                      type="button"
                      onClick={() => removeExcludedWord(word)}
                      aria-label={`Remove excluded word ${word}`}
                      className="rounded-full p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Label htmlFor="max-input-size">Max input size</Label>
                <SettingHint
                  text="Configurable character limit for pasted or uploaded text (default 100,000)."
                  label="About maximum input size"
                />
              </div>
            </div>
            <Input
              id="max-input-size"
              type="number"
              min={1000}
              max={1000000}
              step={10000}
              value={filters.maxInputLength}
              onChange={(e) => {
                const val = Number(e.target.value)
                if (Number.isFinite(val) && val >= 1000) {
                  updateFilters({
                    maxInputLength: Math.min(1_000_000, Math.round(val)),
                  })
                }
              }}
              className="text-xs font-mono"
            />
          </div>
        </section>
      </div>
    </aside>
  )
}
