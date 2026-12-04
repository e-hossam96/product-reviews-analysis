import { useSyncExternalStore } from 'react'

// The page follows the operating system or browser setting by default. The user can pin
// light or dark instead; that choice is kept in localStorage and applied as
// <html data-theme="…">, which the stylesheet reads. index.html applies a saved choice
// before the first paint so the page does not flash the wrong colors.
export type ThemePreference = 'system' | 'light' | 'dark'

export const THEME_KEY = 'reviews-analysis.theme'

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

let current: ThemePreference | null = null
const getPreference = () => (current ??= loadPreference())

export function loadPreference(): ThemePreference {
  try {
    const saved = window.localStorage.getItem(THEME_KEY)
    return saved === 'light' || saved === 'dark' ? saved : 'system'
  } catch {
    return 'system'
  }
}

export function applyPreference(preference: ThemePreference): void {
  const root = document.documentElement
  if (preference === 'system') {
    delete root.dataset.theme
  } else {
    root.dataset.theme = preference
  }
}

export function setPreference(preference: ThemePreference): void {
  try {
    if (preference === 'system') {
      window.localStorage.removeItem(THEME_KEY)
    } else {
      window.localStorage.setItem(THEME_KEY, preference)
    }
  } catch {
    // storage blocked: the choice lasts until the page is reloaded
  }
  current = preference
  applyPreference(preference)
  notify()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // another tab changed the choice
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_KEY) return
    current = loadPreference()
    applyPreference(current)
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

/** The user's choice: system, light or dark. */
export function useThemePreference(): ThemePreference {
  return useSyncExternalStore(subscribe, getPreference, () => 'system')
}
