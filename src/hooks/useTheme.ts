import { useEffect, useState } from 'react'
import { useWordCloudStore } from '@/stores/useWordCloudStore'

export function useTheme() {
  const theme = useWordCloudStore((s) => s.theme)
  const setTheme = useWordCloudStore((s) => s.setTheme)
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    const root = document.documentElement
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const apply = () => {
      const isDark =
        theme === 'dark' || (theme === 'system' && mediaQuery.matches)
      root.classList.toggle('dark', isDark)
      root.style.colorScheme = isDark ? 'dark' : 'light'
      setResolvedTheme(isDark ? 'dark' : 'light')
    }

    apply()

    if (theme === 'system') {
      mediaQuery.addEventListener('change', apply)
      return () => mediaQuery.removeEventListener('change', apply)
    }
    return undefined
  }, [theme])

  return { theme, resolvedTheme, setTheme }
}
