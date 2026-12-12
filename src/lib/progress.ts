const PROGRESS_PREFIX = 'design-ladder:progress'

function key(journey: string, slug: string) {
  return `${PROGRESS_PREFIX}:${journey}:${slug}`
}

export function markPartRead(journey: string, slug: string): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key(journey, slug), '1')
  } catch {
    // ignore
  }
}

export function isPartRead(journey: string, slug: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(key(journey, slug)) === '1'
  } catch {
    return false
  }
}
