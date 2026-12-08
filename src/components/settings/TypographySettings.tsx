import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SettingHint } from '@/components/ui/setting-hint'
import { Slider } from '@/components/ui/slider'
import { FONT_FAMILIES, FONT_WEIGHTS } from '@/constants/defaults'
import { useWordCloudStore } from '@/stores/useWordCloudStore'
import type { FontFamilyOption, FontWeightOption } from '@/types/wordcloud'

export function TypographySettings() {
  const typography = useWordCloudStore((s) => s.settings.typography)
  const updateTypography = useWordCloudStore((s) => s.updateTypography)

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="font-family-select">Font family</Label>
        <Select
          value={typography.fontFamily}
          onValueChange={(value) =>
            updateTypography({ fontFamily: value as FontFamilyOption })
          }
        >
          <SelectTrigger id="font-family-select" aria-label="Font family">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FONT_FAMILIES.map((font) => (
              <SelectItem key={font.value} value={font.value}>
                <span style={{ fontFamily: font.value }}>{font.label}</span>
                <span className="ml-2 text-xs text-muted-foreground">
                  {font.category}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="font-weight-select">Font weight</Label>
        <Select
          value={String(typography.fontWeight)}
          onValueChange={(value) =>
            updateTypography({ fontWeight: Number(value) as FontWeightOption })
          }
        >
          <SelectTrigger id="font-weight-select" aria-label="Font weight">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FONT_WEIGHTS.map((w) => (
              <SelectItem key={w.value} value={String(w.value)}>
                {w.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="min-font-size">Minimum font size</Label>
          <span className="text-xs font-mono text-muted-foreground">
            {typography.minFontSize} px
          </span>
        </div>
        <Slider
          id="min-font-size"
          aria-label="Minimum font size"
          min={8}
          max={64}
          step={1}
          value={[typography.minFontSize]}
          onValueChange={([value]) => updateTypography({ minFontSize: value })}
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="max-font-size">Maximum font size</Label>
          <span className="text-xs font-mono text-muted-foreground">
            {typography.maxFontSize} px
          </span>
        </div>
        <Slider
          id="max-font-size"
          aria-label="Maximum font size"
          min={24}
          max={180}
          step={2}
          value={[typography.maxFontSize]}
          onValueChange={([value]) => updateTypography({ maxFontSize: value })}
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Label htmlFor="word-padding">Word spacing</Label>
            <SettingHint
              text="Controls the minimum pixel gap kept between adjacent words."
              label="About word spacing"
            />
          </div>
          <span className="text-xs font-mono text-muted-foreground">
            {typography.wordPadding} px
          </span>
        </div>
        <Slider
          id="word-padding"
          aria-label="Word spacing"
          min={0}
          max={20}
          step={1}
          value={[typography.wordPadding]}
          onValueChange={([value]) => updateTypography({ wordPadding: value })}
        />
      </div>
    </div>
  )
}
