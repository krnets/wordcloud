import { BarChart3, Palette, Sliders, Type } from 'lucide-react'
import { WordFrequencyTable } from '@/components/frequency/WordFrequencyTable'
import { ColorSettings } from '@/components/settings/ColorSettings'
import { LayoutSettings } from '@/components/settings/LayoutSettings'
import { TypographySettings } from '@/components/settings/TypographySettings'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { WordFrequencyItem } from '@/types/wordcloud'

interface RightSidebarProps {
  frequencyItems: WordFrequencyItem[]
}

export function RightSidebar({ frequencyItems }: RightSidebarProps) {
  return (
    <aside
      aria-label="Customization and word frequency"
      className="flex h-full flex-col bg-card"
    >
      <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
        <div className="flex items-center gap-1.5">
          <Sliders className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
            Customize
          </h2>
        </div>
        <span className="text-[11px] text-muted-foreground">
          {frequencyItems.length} unique
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5">
        <Tabs defaultValue="typography" className="w-full">
          <TabsList aria-label="Customization sections">
            <TabsTrigger value="typography" className="gap-1">
              <Type className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Type</span>
            </TabsTrigger>
            <TabsTrigger value="colors" className="gap-1">
              <Palette className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Colours</span>
            </TabsTrigger>
            <TabsTrigger value="layout" className="gap-1">
              <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Layout</span>
            </TabsTrigger>
            <TabsTrigger value="frequency" className="gap-1">
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Table</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="typography">
            <TypographySettings />
          </TabsContent>

          <TabsContent value="colors">
            <ColorSettings />
          </TabsContent>

          <TabsContent value="layout">
            <LayoutSettings />
          </TabsContent>

          <TabsContent value="frequency">
            <WordFrequencyTable items={frequencyItems} />
          </TabsContent>
        </Tabs>
      </div>
    </aside>
  )
}
