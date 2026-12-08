import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import {
  DEFAULT_SEED,
  DEFAULT_SETTINGS,
  SAMPLE_TEXTS,
  STORAGE_KEY,
} from '@/constants/defaults'
import { generateRandomSeed } from '@/lib/utils'
import type {
  ColorSettings,
  FilterSettings,
  LayoutSettings,
  ProjectFile,
  ThemeMode,
  TypographySettings,
  WordCloudSettings,
} from '@/types/wordcloud'

export interface WordCloudStoreState {
  sourceText: string
  seed: number
  theme: ThemeMode
  hiddenWords: string[]
  settings: WordCloudSettings
  hoveredWord: string | null
  generationTrigger: number

  // Actions
  setSourceText: (text: string) => void
  loadSampleText: (sampleId?: string) => void
  clearSourceText: () => void
  setSeed: (seed: number) => void
  regenerateSeed: () => void
  triggerGenerate: () => void
  setTheme: (theme: ThemeMode) => void
  setHoveredWord: (word: string | null) => void

  updateTypography: (patch: Partial<TypographySettings>) => void
  updateColors: (patch: Partial<ColorSettings>) => void
  updateLayout: (patch: Partial<LayoutSettings>) => void
  updateFilters: (patch: Partial<FilterSettings>) => void

  toggleHiddenWord: (word: string) => void
  showAllHiddenWords: () => void
  addExcludedWord: (word: string) => void
  removeExcludedWord: (word: string) => void

  importProject: (project: ProjectFile) => void
  resetToDefaults: () => void
  clearStoredData: () => void
}

function cloneDefaultSettings(): WordCloudSettings {
  return {
    typography: { ...DEFAULT_SETTINGS.typography },
    colors: {
      ...DEFAULT_SETTINGS.colors,
      customPalette: [...DEFAULT_SETTINGS.colors.customPalette],
    },
    layout: { ...DEFAULT_SETTINGS.layout },
    filters: {
      ...DEFAULT_SETTINGS.filters,
      excludedWords: [...DEFAULT_SETTINGS.filters.excludedWords],
    },
  }
}

const memoryStorageMap = new Map<string, string>()

const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      if (
        typeof window !== 'undefined' &&
        window.localStorage &&
        typeof window.localStorage.getItem === 'function'
      ) {
        return window.localStorage.getItem(name)
      }
    } catch {
      // Fallback to in-memory storage
    }
    return memoryStorageMap.get(name) ?? null
  },
  setItem: (name, value) => {
    try {
      if (
        typeof window !== 'undefined' &&
        window.localStorage &&
        typeof window.localStorage.setItem === 'function'
      ) {
        window.localStorage.setItem(name, value)
        return
      }
    } catch {
      // Fallback to in-memory storage
    }
    memoryStorageMap.set(name, value)
  },
  removeItem: (name) => {
    try {
      if (
        typeof window !== 'undefined' &&
        window.localStorage &&
        typeof window.localStorage.removeItem === 'function'
      ) {
        window.localStorage.removeItem(name)
      }
    } catch {
      // Ignore storage errors
    }
    memoryStorageMap.delete(name)
  },
}

export const useWordCloudStore = create<WordCloudStoreState>()(
  persist(
    (set, get) => ({
      sourceText: SAMPLE_TEXTS[0].text,
      seed: DEFAULT_SEED,
      theme: 'system',
      hiddenWords: [],
      settings: cloneDefaultSettings(),
      hoveredWord: null,
      generationTrigger: 0,

      setSourceText: (text) =>
        set((state) => {
          const maxLen = state.settings.filters.maxInputLength
          return {
            sourceText: text.length > maxLen ? text.slice(0, maxLen) : text,
          }
        }),

      loadSampleText: (sampleId) => {
        const sample =
          SAMPLE_TEXTS.find((s) => s.id === sampleId) ?? SAMPLE_TEXTS[0]
        set({
          sourceText: sample.text,
          hiddenWords: [],
        })
      },

      clearSourceText: () =>
        set({
          sourceText: '',
          hiddenWords: [],
          hoveredWord: null,
        }),

      setSeed: (seed) =>
        set({
          seed: Math.max(1, Math.floor(Math.abs(seed) || DEFAULT_SEED)),
        }),

      regenerateSeed: () =>
        set((state) => ({
          seed: generateRandomSeed(),
          generationTrigger: state.generationTrigger + 1,
        })),

      triggerGenerate: () =>
        set((state) => ({
          generationTrigger: state.generationTrigger + 1,
        })),

      setTheme: (theme) => set({ theme }),

      setHoveredWord: (hoveredWord) => set({ hoveredWord }),

      updateTypography: (patch) =>
        set((state) => {
          const next = { ...state.settings.typography, ...patch }
          if (next.minFontSize > next.maxFontSize) {
            if (patch.minFontSize !== undefined) {
              next.maxFontSize = next.minFontSize
            } else {
              next.minFontSize = next.maxFontSize
            }
          }
          return {
            settings: {
              ...state.settings,
              typography: next,
            },
          }
        }),

      updateColors: (patch) =>
        set((state) => ({
          settings: {
            ...state.settings,
            colors: { ...state.settings.colors, ...patch },
          },
        })),

      updateLayout: (patch) =>
        set((state) => ({
          settings: {
            ...state.settings,
            layout: { ...state.settings.layout, ...patch },
          },
        })),

      updateFilters: (patch) =>
        set((state) => {
          const nextFilters = { ...state.settings.filters, ...patch }
          const nextText =
            state.sourceText.length > nextFilters.maxInputLength
              ? state.sourceText.slice(0, nextFilters.maxInputLength)
              : state.sourceText
          return {
            sourceText: nextText,
            settings: {
              ...state.settings,
              filters: nextFilters,
            },
          }
        }),

      toggleHiddenWord: (word) =>
        set((state) => {
          const key = state.settings.filters.caseSensitive
            ? word
            : word.toLowerCase()
          const exists = state.hiddenWords.some((w) =>
            state.settings.filters.caseSensitive
              ? w === key
              : w.toLowerCase() === key,
          )
          return {
            hiddenWords: exists
              ? state.hiddenWords.filter((w) =>
                  state.settings.filters.caseSensitive
                    ? w !== key
                    : w.toLowerCase() !== key,
                )
              : [...state.hiddenWords, key],
          }
        }),

      showAllHiddenWords: () => set({ hiddenWords: [] }),

      addExcludedWord: (word) => {
        const cleaned = word.trim()
        if (!cleaned) return
        const current = get().settings.filters.excludedWords
        if (current.some((w) => w.toLowerCase() === cleaned.toLowerCase())) {
          return
        }
        set((state) => ({
          settings: {
            ...state.settings,
            filters: {
              ...state.settings.filters,
              excludedWords: [...state.settings.filters.excludedWords, cleaned],
            },
          },
        }))
      },

      removeExcludedWord: (word) =>
        set((state) => ({
          settings: {
            ...state.settings,
            filters: {
              ...state.settings.filters,
              excludedWords: state.settings.filters.excludedWords.filter(
                (w) => w.toLowerCase() !== word.toLowerCase(),
              ),
            },
          },
        })),

      importProject: (project) =>
        set((state) => ({
          sourceText: project.sourceText,
          seed: project.seed,
          theme: project.theme,
          hiddenWords: project.hiddenWords,
          settings: project.settings,
          hoveredWord: null,
          generationTrigger: state.generationTrigger + 1,
        })),

      resetToDefaults: () =>
        set((state) => ({
          seed: DEFAULT_SEED,
          theme: 'system',
          hiddenWords: [],
          settings: cloneDefaultSettings(),
          hoveredWord: null,
          generationTrigger: state.generationTrigger + 1,
        })),

      clearStoredData: () => {
        try {
          window.localStorage.removeItem(STORAGE_KEY)
        } catch {
          // Ignore storage access errors in restricted environments
        }
        set((state) => ({
          sourceText: '',
          seed: DEFAULT_SEED,
          theme: 'system',
          hiddenWords: [],
          settings: cloneDefaultSettings(),
          hoveredWord: null,
          generationTrigger: state.generationTrigger + 1,
        }))
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        sourceText: state.sourceText,
        seed: state.seed,
        theme: state.theme,
        hiddenWords: state.hiddenWords,
        settings: state.settings,
      }),
    },
  ),
)
