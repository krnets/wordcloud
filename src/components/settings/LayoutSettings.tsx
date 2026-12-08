import { Dices } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { SettingHint } from '@/components/ui/setting-hint'
import { Slider } from '@/components/ui/slider'
import { CANVAS_PRESETS } from '@/constants/defaults'
import { useWordCloudStore } from '@/stores/useWordCloudStore'
import type { RotationMode, SpiralType } from '@/types/wordcloud'

export function LayoutSettings() {
  const layout = useWordCloudStore((s) => s.settings.layout)
  const seed = useWordCloudStore((s) => s.seed)
  const updateLayout = useWordCloudStore((s) => s.updateLayout)
  const setSeed = useWordCloudStore((s) => s.setSeed)
  const regenerateSeed = useWordCloudStore((s) => s.regenerateSeed)

  const matchingPreset = CANVAS_PRESETS.find(
    (p) => p.width === layout.canvasWidth && p.height === layout.canvasHeight,
  )

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="max-words-slider">Maximum words</Label>
          <span className="text-xs font-mono text-muted-foreground">
            {layout.maxWords}
          </span>
        </div>
        <Slider
          id="max-words-slider"
          aria-label="Maximum number of words"
          min={10}
          max={300}
          step={5}
          value={[layout.maxWords]}
          onValueChange={([value]) => updateLayout({ maxWords: value })}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="rotation-mode-select">Word rotation</Label>
        <Select
          value={layout.rotationMode}
          onValueChange={(value) =>
            updateLayout({ rotationMode: value as RotationMode })
          }
        >
          <SelectTrigger id="rotation-mode-select" aria-label="Word rotation mode">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="horizontal">Horizontal only (0°)</SelectItem>
            <SelectItem value="orthogonal">
              Horizontal &amp; Vertical (0° / {layout.rotationAngle}°)
            </SelectItem>
            <SelectItem value="multi">
              Multi-angle (-{layout.rotationAngle}° to +{layout.rotationAngle}°)
            </SelectItem>
            <SelectItem value="random">
              Free random (-{layout.rotationAngle}° to +{layout.rotationAngle}°)
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {layout.rotationMode !== 'horizontal' && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="rotation-angle-slider">Rotation angle</Label>
            <span className="text-xs font-mono text-muted-foreground">
              {layout.rotationAngle}°
            </span>
          </div>
          <Slider
            id="rotation-angle-slider"
            aria-label="Rotation angle"
            min={0}
            max={90}
            step={5}
            value={[layout.rotationAngle]}
            onValueChange={([value]) => updateLayout({ rotationAngle: value })}
          />
        </div>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5">
          <Label htmlFor="spiral-select">Layout algorithm</Label>
          <SettingHint
            text="Archimedean produces an organic oval cloud; Rectangular packs words tightly along boxy proportions."
            label="About layout algorithm"
          />
        </div>
        <Select
          value={layout.spiral}
          onValueChange={(value) =>
            updateLayout({ spiral: value as SpiralType })
          }
        >
          <SelectTrigger id="spiral-select" aria-label="Layout algorithm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="archimedean">Archimedean spiral</SelectItem>
            <SelectItem value="rectangular">Rectangular spiral</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Separator />

      {/* Canvas dimensions */}
      <div className="space-y-2.5">
        <Label htmlFor="canvas-preset-select">Canvas dimensions</Label>
        <Select
          value={
            matchingPreset
              ? `${matchingPreset.width}x${matchingPreset.height}`
              : 'custom'
          }
          onValueChange={(val) => {
            if (val === 'custom') return
            const [w, h] = val.split('x').map(Number)
            if (w && h) updateLayout({ canvasWidth: w, canvasHeight: h })
          }}
        >
          <SelectTrigger id="canvas-preset-select" aria-label="Canvas dimension preset">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CANVAS_PRESETS.map((preset) => (
              <SelectItem
                key={preset.label}
                value={`${preset.width}x${preset.height}`}
              >
                {preset.label}
              </SelectItem>
            ))}
            {!matchingPreset && (
              <SelectItem value="custom">
                Custom ({layout.canvasWidth} × {layout.canvasHeight})
              </SelectItem>
            )}
          </SelectContent>
        </Select>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label htmlFor="canvas-width" className="text-[11px] text-muted-foreground">
              Width (px)
            </Label>
            <Input
              id="canvas-width"
              type="number"
              min={300}
              max={4000}
              step={50}
              value={layout.canvasWidth}
              onChange={(e) => {
                const v = Number(e.target.value)
                if (Number.isFinite(v) && v >= 300 && v <= 4000) {
                  updateLayout({ canvasWidth: Math.round(v) })
                }
              }}
              className="font-mono text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="canvas-height" className="text-[11px] text-muted-foreground">
              Height (px)
            </Label>
            <Input
              id="canvas-height"
              type="number"
              min={200}
              max={4000}
              step={50}
              value={layout.canvasHeight}
              onChange={(e) => {
                const v = Number(e.target.value)
                if (Number.isFinite(v) && v >= 200 && v <= 4000) {
                  updateLayout({ canvasHeight: Math.round(v) })
                }
              }}
              className="font-mono text-xs"
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Reproducible seed */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5">
          <Label htmlFor="layout-seed">Layout seed</Label>
          <SettingHint
            text="Using the same seed and settings reproduces the exact same word placement every time."
            label="About layout seed"
          />
        </div>
        <div className="flex gap-1.5">
          <Input
            id="layout-seed"
            type="number"
            min={1}
            max={9999999}
            value={seed}
            onChange={(e) => {
              const v = Number(e.target.value)
              if (Number.isFinite(v) && v > 0) setSeed(v)
            }}
            className="font-mono text-xs"
          />
          <Button
            variant="outline"
            size="icon"
            onClick={regenerateSeed}
            aria-label="Randomize layout seed"
            title="Randomize seed"
          >
            <Dices className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
