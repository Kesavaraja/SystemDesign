const KEY = 'ui.theme'

export type Theme = 'dark' | 'light'

export function applyInitialTheme() {
  const stored = (localStorage.getItem(KEY) as Theme | null) ?? 'dark'
  setTheme(stored)
}

export function setTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('light', theme === 'light')
  root.classList.toggle('dark', theme === 'dark')
  localStorage.setItem(KEY, theme)
}

export function getTheme(): Theme {
  return document.documentElement.classList.contains('light') ? 'light' : 'dark'
}

export function toggleTheme(): Theme {
  const next: Theme = getTheme() === 'dark' ? 'light' : 'dark'
  setTheme(next)
  return next
}
