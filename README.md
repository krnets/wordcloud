# WordCloud

A lightweight, modern, client-side word cloud generator that transforms text into customizable SVG and high-DPI PNG visualizations entirely within your browser.

No backend server, no external API keys, no analytics, and zero transmission of your text.

## Features

- **Flexible Text Input:** Type or paste text, upload `.txt` or `.md` files, load curated sample texts, view live word/character counters, and configure the maximum input size (default 100,000 characters).
- **Unicode-Aware Text Processing:** Normalizes casing (or preserves it), removes punctuation, strips English stop words by default, filters by minimum word length and frequency, optionally excludes numbers, and supports custom excluded words.
- **Collision-Free Layout Engine:** Powered by `d3-cloud` with Archimedean and rectangular spirals, horizontal/vertical/multi-angle/random rotations, configurable canvas dimensions, and seeded PRNG reproducibility.
- **Rich Customization:**
  - **Typography:** Locally bundled fonts (`Inter`, `Space Grotesk`, `Merriweather`, `Playfair Display`, `JetBrains Mono`, `System UI`), font weight, min/max font sizes, and word padding.
  - **Colours:** 8 curated colour palettes (default: `Ocean`), custom hex colour palette editor, transparent or solid background, randomized colours, and monochrome shading mode.
  - **Interactive Workspace:** Zoom controls, fit-to-view, regenerate layout, fullscreen preview, and responsive collapsible sidebars.
- **Interactive Word Frequency Table:** Sort by rank, word, frequency, or percentage; inspect assigned colours; hide/show individual words; and cross-highlight between cloud and table on hover.
- **Watermark-Free Exports:** Export PNG (1×, 2×, 4× resolution), standalone SVG, CSV frequency data, and complete JSON project files.
- **Local Persistence & Themes:** Automatically saves your project in `localStorage` with one-click reset or clear-data controls, plus Light, Dark, and System themes.

## Technology Stack

- **UI & State:** React 19, TypeScript, Tailwind CSS v4, Radix UI / shadcn-style accessible components, Lucide icons, Zustand
- **Visualization:** D3 (`d3-cloud`, `d3-scale`) with SVG primary rendering and Canvas PNG rasterization
- **Build & Testing:** Vite, Vitest, Testing Library, Playwright, ESLint
- **CI/CD & Hosting:** GitHub Actions + GitHub Pages

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run unit tests
npm test

# Typecheck and lint
npm run typecheck
npm run lint

# Build for production
npm run build

# Run end-to-end tests (requires Playwright browser)
npm run test:e2e
```

## Project Structure

```text
wordcloud/
├── public/
├── src/
│   ├── components/
│   │   ├── cloud/       # Interactive SVG preview workspace & controls
│   │   ├── editor/      # Source text editor, upload & text filters
│   │   ├── export/      # PNG (1x/2x/4x), SVG, CSV, JSON export menu
│   │   ├── frequency/   # Accessible sortable word frequency table
│   │   ├── layout/      # Header and status bar
│   │   ├── settings/    # Typography, colours, layout & right sidebar
│   │   └── ui/          # Accessible Radix-backed UI primitives
│   ├── constants/       # Default configuration, fonts, presets, samples
│   ├── hooks/           # Theme and debounced/cancellable layout hooks
│   ├── lib/             # Tokenizer, frequency, layout, palettes, validation, export
│   ├── stores/          # Zustand store with localStorage persistence
│   └── types/           # TypeScript domain definitions
├── tests/
│   ├── unit/            # Vitest unit test suite
│   └── e2e/             # Playwright end-to-end workflow tests
└── .github/workflows/   # CI and GitHub Pages deployment workflows
```

## Privacy & Security

All text processing, frequency analysis, layout calculation, and image export happen 100% locally in your browser. Imported JSON project files are strictly validated before loading, and user-provided text is safely escaped in both React and exported SVG markup.

## Licence

Released under the [MIT Licence](./LICENSE).
