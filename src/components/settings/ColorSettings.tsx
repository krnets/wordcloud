import { useState } from 'react'
import { Check, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { SettingHint } from '@/components/ui/setting-hint'
import { Switch } from '@/components/ui/switch'
import { isValidHexColor, PREDEFINED_PALETTES } from '@/lib/palettes'
import { cn } from '@/lib/utils'
import { useWordCloudStore } from '@/stores/useWordCloudStore'

export function ColorSettings() {
  const colors = useWordCloudStore((s) => s.settings.colors)
  const updateColors = useWordCloudStore((s) => s.updateColors)
  const [newColor, setNewColor] = useState('#0EA5E9')

  const handleAddCustomColor = () => {
    if (!isValidHexColor(newColor)) return
    const next = [...colors.customPalette, newColor.toUpperCase()].slice(0, 12)
    updateColors({ customPalette: next, paletteId: 'custom' })
  }

  const handleUpdateCustomColor = (index: number, value: string) => {
    const next = colors.customPalette.map((c, i) => (i === index ? value : c))
    updateColors({ customPalette: next, paletteId: 'custom' })
  }

  const handleRemoveCustomColor = (index: number) => {
    if (colors.customPalette.length <= 1) return
    const next = colors.customPalette.filter((_, i) => i !== index)
    updateColors({ customPalette: next })
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Colour palette</Label>
        <div
          role="radiogroup"
          aria-label="Predefined colour palettes"
          className="grid grid-cols-2 gap-2"
        >
          {PREDEFINED_PALETTES.map((palette) => {
            const selected = !colors.monochrome && colors.paletteId === palette.id
            return (
              <button
                key={palette.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() =>
                  updateColors({ paletteId: palette.id, monochrome: false })
                }
                className={cn(
                  'flex flex-col gap-1.5 rounded-lg border p-2 text-left transition-colors cursor-pointer',
                  selected
                    ? 'border-primary bg-accent/50'
                    : 'border-border bg-card hover:bg-secondary/60',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-foreground">
                    {palette.name}
                  </span>
                  {selected && (
                    <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  )}
                </div>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full">
                  {palette.colors.map((hex) => (
                    <span
                      key={hex}
                      className="flex-1"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </button>
            )
          })}

          <button
            type="button"
            role="radio"
            aria-checked={!colors.monochrome && colors.paletteId === 'custom'}
            onClick={() =>
              updateColors({ paletteId: 'custom', monochrome: false })
            }
            className={cn(
              'col-span-2 flex flex-col gap-1.5 rounded-lg border p-2 text-left transition-colors cursor-pointer',
              !colors.monochrome && colors.paletteId === 'custom'
                ? 'border-primary bg-accent/50'
                : 'border-border bg-card hover:bg-secondary/60',
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-foreground">
                Custom Palette
              </span>
              {!colors.monochrome && colors.paletteId === 'custom' && (
                <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              )}
            </div>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full">
              {colors.customPalette.map((hex, i) => (
                <span
                  key={`${hex}-${i}`}
                  className="flex-1"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </button>
        </div>
      </div>

      {/* Custom Palette Editor */}
      {colors.paletteId === 'custom' && !colors.monochrome && (
        <div className="space-y-2 rounded-lg border border-border bg-secondary/40 p-2.5">
          <div className="flex items-center justify-between">
            <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Custom Colours ({colors.customPalette.length}/12)
            </Label>
          </div>
          <div className="space-y-1.5">
            {colors.customPalette.map((hex, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <input
                  type="color"
                  aria-label={`Custom colour ${idx + 1}`}
                  value={isValidHexColor(hex) ? hex : '#0EA5E9'}
                  onChange={(e) => handleUpdateCustomColor(idx, e.target.value)}
                  className="h-7 w-8 shrink-0 cursor-pointer rounded border border-input bg-transparent p-0.5"
                />
                <Input
                  value={hex}
                  aria-label={`Custom colour ${idx + 1} hex code`}
                  onChange={(e) => handleUpdateCustomColor(idx, e.target.value)}
                  className="h-7 font-mono text-xs uppercase"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={colors.customPalette.length <= 1}
                  onClick={() => handleRemoveCustomColor(idx)}
                  aria-label={`Remove custom colour ${idx + 1}`}
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>

          {colors.customPalette.length < 12 && (
            <div className="flex items-center gap-1.5 pt-1">
              <input
                type="color"
                aria-label="Pick new custom colour"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                className="h-7 w-8 shrink-0 cursor-pointer rounded border border-input bg-transparent p-0.5"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={handleAddCustomColor}
                className="h-7 flex-1 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Colour
              </Button>
            </div>
          )}
        </div>
      )}

      <Separator />

      {/* Background controls */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="transparent-bg">Transparent background</Label>
          <Switch
            id="transparent-bg"
            checked={colors.transparentBackground}
            onCheckedChange={(checked) =>
              updateColors({ transparentBackground: checked })
            }
          />
        </div>

        {!colors.transparentBackground && (
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="bg-color-input">Background colour</Label>
            <div className="flex items-center gap-1.5">
              <input
                id="bg-color-input"
                type="color"
                value={colors.backgroundColor}
                onChange={(e) =>
                  updateColors({ backgroundColor: e.target.value })
                }
                className="h-7 w-8 cursor-pointer rounded border border-input bg-transparent p-0.5"
              />
              <Input
                aria-label="Background colour hex"
                value={colors.backgroundColor}
                onChange={(e) => {
                  const val = e.target.value
                  if (isValidHexColor(val)) {
                    updateColors({ backgroundColor: val })
                  }
                }}
                className="h-7 w-24 font-mono text-xs uppercase"
              />
            </div>
          </div>
        )}
      </div>

      <Separator />

      {/* Colour behavior toggles */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Label htmlFor="randomize-colors">Randomize word colours</Label>
            <SettingHint
              text="Shuffles palette colours across words using the current layout seed instead of cycling in frequency order."
              label="About randomized word colours"
            />
          </div>
          <Switch
            id="randomize-colors"
            disabled={colors.monochrome}
            checked={colors.randomizeColors}
            onCheckedChange={(checked) =>
              updateColors({ randomizeColors: checked })
            }
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Label htmlFor="monochrome-mode">Monochrome mode</Label>
            <SettingHint
              text="Renders all words in shaded tones of a single base colour based on frequency."
              label="About monochrome mode"
            />
          </div>
          <Switch
            id="monochrome-mode"
            checked={colors.monochrome}
            onCheckedChange={(checked) => updateColors({ monochrome: checked })}
          />
        </div>

        {colors.monochrome && (
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="monochrome-color">Base colour</Label>
            <div className="flex items-center gap-1.5">
              <input
                id="monochrome-color"
                type="color"
                value={colors.monochromeColor}
                onChange={(e) =>
                  updateColors({ monochromeColor: e.target.value })
                }
                className="h-7 w-8 cursor-pointer rounded border border-input bg-transparent p-0.5"
              />
              <Input
                aria-label="Monochrome base colour hex"
                value={colors.monochromeColor}
                onChange={(e) => {
                  const val = e.target.value
                  if (isValidHexColor(val)) {
                    updateColors({ monochromeColor: val })
                  }
                }}
                className="h-7 w-24 font-mono text-xs uppercase"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
