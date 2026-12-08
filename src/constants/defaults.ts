import type {
  FontFamilyOption,
  FontWeightOption,
  WordCloudSettings,
} from '@/types/wordcloud'

export const DEFAULT_SEED = 42197

export const DEFAULT_SETTINGS: WordCloudSettings = {
  typography: {
    fontFamily: 'Inter',
    fontWeight: 600,
    minFontSize: 12,
    maxFontSize: 96,
    wordPadding: 4,
  },
  colors: {
    paletteId: 'ocean',
    customPalette: ['#0EA5E9', '#6366F1', '#EC4899', '#F59E0B', '#10B981'],
    backgroundColor: '#FFFFFF',
    transparentBackground: true,
    randomizeColors: false,
    monochrome: false,
    monochromeColor: '#0284C7',
  },
  layout: {
    maxWords: 100,
    rotationMode: 'orthogonal',
    rotationAngle: 90,
    canvasWidth: 1200,
    canvasHeight: 800,
    spiral: 'archimedean',
  },
  filters: {
    removeStopWords: true,
    caseSensitive: false,
    includeNumbers: false,
    minWordLength: 3,
    minFrequency: 1,
    excludedWords: [],
    maxInputLength: 100_000,
  },
}

export const FONT_FAMILIES: { value: FontFamilyOption; label: string; category: string }[] = [
  { value: 'Inter', label: 'Inter', category: 'Sans-serif' },
  { value: 'Space Grotesk', label: 'Space Grotesk', category: 'Geometric' },
  { value: 'Merriweather', label: 'Merriweather', category: 'Serif' },
  { value: 'Playfair Display', label: 'Playfair Display', category: 'Display Serif' },
  { value: 'JetBrains Mono', label: 'JetBrains Mono', category: 'Monospace' },
  { value: 'system-ui', label: 'System UI', category: 'System' },
]

export const FONT_WEIGHTS: { value: FontWeightOption; label: string }[] = [
  { value: 400, label: 'Regular (400)' },
  { value: 500, label: 'Medium (500)' },
  { value: 600, label: 'SemiBold (600)' },
  { value: 700, label: 'Bold (700)' },
  { value: 800, label: 'ExtraBold (800)' },
]

export const CANVAS_PRESETS: { label: string; width: number; height: number }[] = [
  { label: 'Default (1200 × 800)', width: 1200, height: 800 },
  { label: 'HD 16:9 (1600 × 900)', width: 1600, height: 900 },
  { label: 'Square (1000 × 1000)', width: 1000, height: 1000 },
  { label: 'Social Card (1200 × 630)', width: 1200, height: 630 },
  { label: 'Portrait (900 × 1200)', width: 900, height: 1200 },
]

export const SAMPLE_TEXTS: { id: string; label: string; text: string }[] = [
  {
    id: 'design-engineering',
    label: 'Design & Engineering',
    text: `Design and engineering thrive where creativity meets precision. Modern web applications combine thoughtful design, accessible interfaces, clean architecture, and reliable engineering to build tools people genuinely enjoy using.

Great design is never merely decorative: design clarifies intent, reduces friction, and shapes how users perceive performance and craft. Typography, colour harmony, visual hierarchy, spacing, and contrast work together so every interaction feels effortless and deliberate.

Modern engineering brings that vision to life directly in the browser. TypeScript provides confidence and maintainability; React enables modular, declarative interfaces; scalable vector graphics render crisp visualizations at every resolution; and local client-side processing protects user privacy by keeping data entirely on the device.

Innovation grows from iteration, curiosity, and open-source collaboration. Developers and designers experiment, prototype, measure, refine, test, and document their craft. Accessibility ensures every user—whether navigating with a keyboard, screen reader, touch screen, or desktop display—experiences the same clarity and responsiveness.

Build software that is fast, resilient, minimal, accessible, transparent, and delightful. Design with empathy, engineer with discipline, test thoroughly, and share openly with the community.`,
  },
  {
    id: 'science-nature',
    label: 'Ocean & Ecology',
    text: `Ocean ecosystems connect climate, biodiversity, coral reefs, deep trenches, coastal estuaries, and open currents across our planet. Sunlight filters through surface waters where microscopic phytoplankton drive marine food webs and produce a vital share of Earth's oxygen.

Ocean currents circulate warmth, nutrients, and marine life between tropical lagoons and polar seas. Whales, dolphins, sea turtles, kelp forests, seagrass meadows, and reef fish depend on balanced ocean chemistry, healthy habitats, and protected migration corridors.

Conservation science combines satellite observation, acoustic monitoring, oceanography, and local stewardship to protect marine biodiversity. Restoring mangroves, safeguarding coral ecosystems, reducing plastic pollution, and supporting sustainable fisheries strengthen coastal resilience and ocean health for future generations.`,
  },
]

export const GITHUB_REPO_URL = 'https://github.com/yourusername/wordcloud'
export const STORAGE_KEY = 'wordcloud-project-v1'
