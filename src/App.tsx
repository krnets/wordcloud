import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import { WordCloudWorkspace } from '@/components/cloud/WordCloudWorkspace'
import { SourceEditorSidebar } from '@/components/editor/SourceEditorSidebar'
import { Header } from '@/components/layout/Header'
import { StatusBar } from '@/components/layout/StatusBar'
import { RightSidebar } from '@/components/settings/RightSidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useTheme } from '@/hooks/useTheme'
import { useWordCloud } from '@/hooks/useWordCloud'
import { cn } from '@/lib/utils'
import { useWordCloudStore } from '@/stores/useWordCloudStore'

interface Notification {
  id: number
  message: string
  type: 'info' | 'error'
}

export function App() {
  useTheme()

  const sourceText = useWordCloudStore((s) => s.sourceText)
  const { frequencyItems, placedWords, stats, isGenerating, error } =
    useWordCloud()

  // On desktop (>=1024px) both sidebars start open; on smaller screens start collapsed so workspace is front-and-center
  const [leftOpen, setLeftOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  )
  const [rightOpen, setRightOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false,
  )
  const [notification, setNotification] = useState<Notification | null>(null)

  const handleNotify = useCallback(
    (message: string, type: 'info' | 'error' = 'info') => {
      setNotification({ id: Date.now(), message, type })
    },
    [],
  )

  useEffect(() => {
    if (!notification) return
    const timeout = window.setTimeout(() => {
      setNotification((curr) => (curr?.id === notification.id ? null : curr))
    }, 4500)
    return () => window.clearTimeout(timeout)
  }, [notification])

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-screen flex-col overflow-hidden bg-background text-foreground">
        <Header
          leftOpen={leftOpen}
          rightOpen={rightOpen}
          onToggleLeft={() => setLeftOpen((v) => !v)}
          onToggleRight={() => setRightOpen((v) => !v)}
          placedWords={placedWords}
          frequencyItems={frequencyItems}
          onNotify={handleNotify}
        />

        {/* Notification banner */}
        {notification && (
          <div
            role={notification.type === 'error' ? 'alert' : 'status'}
            aria-live={notification.type === 'error' ? 'assertive' : 'polite'}
            className={cn(
              'fixed right-4 top-16 z-50 flex max-w-sm items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs font-medium shadow-lg',
              notification.type === 'error'
                ? 'border-destructive/40 bg-destructive text-destructive-foreground'
                : 'border-border bg-popover text-popover-foreground',
            )}
          >
            {notification.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
            )}
            <span className="flex-1">{notification.message}</span>
            <button
              type="button"
              onClick={() => setNotification(null)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-80 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Main 3-column responsive shell */}
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          {/* Left Sidebar (Desktop docked, Mobile overlay drawer) */}
          {leftOpen && (
            <>
              <div
                aria-hidden="true"
                onClick={() => setLeftOpen(false)}
                className="fixed inset-0 top-13 z-30 bg-black/40 lg:hidden"
              />
              <div className="fixed inset-y-0 left-0 top-13 z-40 w-[300px] max-w-[85vw] border-r border-border shadow-xl lg:static lg:z-auto lg:w-[290px] lg:shrink-0 lg:shadow-none xl:w-[310px]">
                <SourceEditorSidebar onNotify={handleNotify} />
              </div>
            </>
          )}

          {/* Center Preview Workspace */}
          <WordCloudWorkspace
            placedWords={placedWords}
            isGenerating={isGenerating}
            error={error}
            hasSourceText={sourceText.trim().length > 0}
          />

          {/* Right Sidebar (Desktop docked, Mobile overlay drawer) */}
          {rightOpen && (
            <>
              <div
                aria-hidden="true"
                onClick={() => setRightOpen(false)}
                className="fixed inset-0 top-13 z-30 bg-black/40 lg:hidden"
              />
              <div className="fixed inset-y-0 right-0 top-13 z-40 w-[320px] max-w-[88vw] border-l border-border shadow-xl lg:static lg:z-auto lg:w-[320px] lg:shrink-0 lg:shadow-none xl:w-[340px]">
                <RightSidebar frequencyItems={frequencyItems} />
              </div>
            </>
          )}
        </div>

        <StatusBar stats={stats} isGenerating={isGenerating} />
      </div>
    </TooltipProvider>
  )
}

export default App
