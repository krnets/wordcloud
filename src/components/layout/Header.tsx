import { useRef } from 'react'
import {
  Cloud,
  Github,
  Monitor,
  Moon,
  PanelLeft,
  PanelRight,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react'
import { ExportMenu } from '@/components/export/ExportMenu'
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
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { GITHUB_REPO_URL } from '@/constants/defaults'
import { useTheme } from '@/hooks/useTheme'
import { validateProjectFile } from '@/lib/validation'
import { useWordCloudStore } from '@/stores/useWordCloudStore'
import type {
  PlacedWord,
  ThemeMode,
  WordFrequencyItem,
} from '@/types/wordcloud'

interface HeaderProps {
  leftOpen: boolean
  rightOpen: boolean
  onToggleLeft: () => void
  onToggleRight: () => void
  placedWords: PlacedWord[]
  frequencyItems: WordFrequencyItem[]
  onNotify: (message: string, type?: 'info' | 'error') => void
}

export function Header({
  leftOpen,
  rightOpen,
  onToggleLeft,
  onToggleRight,
  placedWords,
  frequencyItems,
  onNotify,
}: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { theme, setTheme } = useTheme()
  const importProject = useWordCloudStore((s) => s.importProject)
  const resetToDefaults = useWordCloudStore((s) => s.resetToDefaults)
  const clearStoredData = useWordCloudStore((s) => s.clearStoredData)

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (!file.name.toLowerCase().endsWith('.json')) {
      onNotify('Please select a valid .json WordCloud project file.', 'error')
      return
    }

    try {
      const raw = await file.text()
      const parsed: unknown = JSON.parse(raw)
      const result = validateProjectFile(parsed)
      if (!result.valid || !result.data) {
        onNotify(
          `Invalid project file: ${result.errors.join(' ')}`,
          'error',
        )
        return
      }
      importProject(result.data)
      onNotify(`Imported project "${file.name}".`)
    } catch {
      onNotify('Could not parse JSON project file. Check file syntax.', 'error')
    }
  }

  const ThemeIcon =
    theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor

  const selectTheme = (next: ThemeMode) => {
    setTheme(next)
  }

  return (
    <header className="flex h-13 shrink-0 items-center justify-between border-b border-border bg-card px-3 sm:px-4">
      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={leftOpen ? 'secondary' : 'ghost'}
              size="icon"
              onClick={onToggleLeft}
              aria-label={leftOpen ? 'Collapse source sidebar' : 'Expand source sidebar'}
              aria-pressed={leftOpen}
            >
              <PanelLeft className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {leftOpen ? 'Hide source text sidebar' : 'Show source text sidebar'}
          </TooltipContent>
        </Tooltip>

        <div className="flex items-center gap-2 pl-0.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <Cloud className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <h1 className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
              WordCloud
            </h1>
          </div>
        </div>
      </div>

      <nav aria-label="Application actions" className="flex items-center gap-1.5 sm:gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="sr-only"
          aria-label="Import JSON project file"
          onChange={handleImportFile}
        />

        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-4 w-4" />
          <span className="hidden sm:inline">Import</span>
        </Button>

        <ExportMenu
          placedWords={placedWords}
          frequencyItems={frequencyItems}
          onNotify={onNotify}
        />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              aria-label="Reset or clear local data"
              title="Reset settings or clear local data"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Project &amp; Storage</DropdownMenuLabel>
            <DropdownMenuItem
              onSelect={() => {
                resetToDefaults()
                onNotify('Customization settings reset to defaults.')
              }}
            >
              <RotateCcw className="h-4 w-4 text-muted-foreground" />
              <span>Reset Settings to Defaults</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={() => {
                clearStoredData()
                onNotify('Cleared all locally stored data.')
              }}
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear Local Data &amp; Text</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              aria-label={`Switch theme (current: ${theme})`}
            >
              <ThemeIcon className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Appearance</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => selectTheme('light')}>
              <Sun className="h-4 w-4 text-muted-foreground" />
              <span>Light</span>
              {theme === 'light' && (
                <span className="ml-auto text-xs text-primary font-medium">Active</span>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => selectTheme('dark')}>
              <Moon className="h-4 w-4 text-muted-foreground" />
              <span>Dark</span>
              {theme === 'dark' && (
                <span className="ml-auto text-xs text-primary font-medium">Active</span>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => selectTheme('system')}>
              <Monitor className="h-4 w-4 text-muted-foreground" />
              <span>System</span>
              {theme === 'system' && (
                <span className="ml-auto text-xs text-primary font-medium">Active</span>
              )}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Tooltip>
          <TooltipTrigger asChild>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="Open GitHub repository"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-foreground shadow-xs transition-colors hover:bg-secondary"
            >
              <Github className="h-4 w-4" />
            </a>
          </TooltipTrigger>
          <TooltipContent>GitHub Repository</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={rightOpen ? 'secondary' : 'ghost'}
              size="icon"
              onClick={onToggleRight}
              aria-label={rightOpen ? 'Collapse customize sidebar' : 'Expand customize sidebar'}
              aria-pressed={rightOpen}
            >
              <PanelRight className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {rightOpen ? 'Hide customization sidebar' : 'Show customization sidebar'}
          </TooltipContent>
        </Tooltip>
      </nav>
    </header>
  )
}
