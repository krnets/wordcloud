import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '@/constants/defaults'
import {
  validateProjectFile,
  validateSettings,
  validateTextUploadFile,
} from '@/lib/validation'

describe('validation', () => {
  it('accepts valid default settings', () => {
    const res = validateSettings(DEFAULT_SETTINGS)
    expect(res.valid).toBe(true)
    expect(res.data).toEqual(DEFAULT_SETTINGS)
  })

  it('rejects non-object settings', () => {
    expect(validateSettings(null).valid).toBe(false)
    expect(validateSettings('bad').valid).toBe(false)
  })

  it('reports error when minFontSize exceeds maxFontSize', () => {
    const res = validateSettings({
      ...DEFAULT_SETTINGS,
      typography: {
        ...DEFAULT_SETTINGS.typography,
        minFontSize: 80,
        maxFontSize: 24,
      },
    })
    expect(res.valid).toBe(false)
    expect(res.errors[0]).toMatch(/minimum font size/i)
  })

  it('clamps out-of-range numeric layout and filter values safely', () => {
    const res = validateSettings({
      ...DEFAULT_SETTINGS,
      layout: {
        ...DEFAULT_SETTINGS.layout,
        canvasWidth: 99999,
        canvasHeight: 10,
        maxWords: 5000,
      },
    })
    expect(res.valid).toBe(true)
    expect(res.data?.layout.canvasWidth).toBe(4000)
    expect(res.data?.layout.canvasHeight).toBe(200)
    expect(res.data?.layout.maxWords).toBe(500)
  })

  it('validates complete project files and rejects malformed inputs', () => {
    const validProject = {
      version: 1,
      app: 'WordCloud',
      exportedAt: '2026-01-01T00:00:00.000Z',
      sourceText: 'Hello world',
      seed: 12345,
      theme: 'dark',
      hiddenWords: ['world'],
      settings: DEFAULT_SETTINGS,
    }
    const ok = validateProjectFile(validProject)
    expect(ok.valid).toBe(true)
    expect(ok.data?.seed).toBe(12345)
    expect(ok.data?.theme).toBe('dark')

    const badApp = validateProjectFile({ ...validProject, app: 'OtherApp' })
    expect(badApp.valid).toBe(false)

    const missingText = validateProjectFile({ version: 1, settings: DEFAULT_SETTINGS })
    expect(missingText.valid).toBe(false)

    const badVersion = validateProjectFile({ ...validProject, version: 99 })
    expect(badVersion.valid).toBe(false)
  })

  it('validates text file uploads (.txt and .md only)', () => {
    expect(validateTextUploadFile('notes.txt', 1024).valid).toBe(true)
    expect(validateTextUploadFile('README.MD', 2048).valid).toBe(true)
    expect(validateTextUploadFile('image.png', 1024).valid).toBe(false)
    expect(validateTextUploadFile('huge.txt', 10 * 1024 * 1024).valid).toBe(
      false,
    )
  })
})
