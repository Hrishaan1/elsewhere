import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'elsewhere.theme'
const listeners = new Set<() => void>()

function readStoredTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'dark' || stored === 'light') return stored
  } catch {
    // A blocked storage should not stop the app from loading.
  }
  return 'light'
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#10150f' : '#f5efe3')
}

let currentTheme: Theme = typeof window === 'undefined' ? 'light' : readStoredTheme()

// index.html already applies the saved choice before paint; this keeps the
// document and the browser theme colour in sync once the app loads.
if (typeof document !== 'undefined') {
  applyTheme(currentTheme)
}

export function setTheme(theme: Theme) {
  currentTheme = theme
  try {
    window.localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Ignore storage errors; the choice still applies for this visit.
  }
  applyTheme(theme)
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    subscribe,
    () => currentTheme,
    () => 'light' as Theme,
  )
}
