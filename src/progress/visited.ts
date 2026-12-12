import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'designladder:visited:v1'

type Store = { [slug: string]: number } // slug -> timestamp of first visit

function loadStore(): Store {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object') return parsed as Store
  } catch {
    /* ignore */
  }
  return {}
}

function saveStore(s: Store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
    window.dispatchEvent(new CustomEvent('designladder:visited-changed'))
  } catch {
    /* ignore */
  }
}

export function markVisited(slug: string) {
  const s = loadStore()
  if (s[slug]) return
  s[slug] = Date.now()
  saveStore(s)
}

export function clearAllVisited() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    window.dispatchEvent(new CustomEvent('designladder:visited-changed'))
  } catch {
    /* ignore */
  }
}

export function useVisitedSet(): {
  visited: Set<string>
  count: number
  reset: () => void
} {
  const [store, setStore] = useState<Store>(() => loadStore())

  useEffect(() => {
    function onChange() {
      setStore(loadStore())
    }
    window.addEventListener('designladder:visited-changed', onChange)
    window.addEventListener('storage', onChange)
    return () => {
      window.removeEventListener('designladder:visited-changed', onChange)
      window.removeEventListener('storage', onChange)
    }
  }, [])

  const visited = new Set(Object.keys(store))
  const reset = useCallback(() => clearAllVisited(), [])
  return { visited, count: visited.size, reset }
}
