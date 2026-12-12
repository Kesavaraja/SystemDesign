const STORAGE_KEY = 'flash.leitner.v1'
const BOXES = 5
const DAY = 24 * 60 * 60 * 1000
const INTERVALS = [0, 1 * DAY, 3 * DAY, 7 * DAY, 14 * DAY, 30 * DAY]

export interface CardState {
  box: number
  dueAt: number
  seen: number
  correct: number
}

type State = Record<string, CardState>

function load(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as State
  } catch {
    return {}
  }
}

function save(state: State) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // quota or unavailable — ignore; the session still works
  }
}

export function stateFor(id: string): CardState {
  const st = load()
  return (
    st[id] ?? {
      box: 0,
      dueAt: 0,
      seen: 0,
      correct: 0,
    }
  )
}

export function dueNow(ids: string[], now = Date.now()): string[] {
  const st = load()
  const due: string[] = []
  const fresh: string[] = []
  for (const id of ids) {
    const s = st[id]
    if (!s) {
      fresh.push(id)
    } else if (s.dueAt <= now) {
      due.push(id)
    }
  }
  return [...due, ...fresh]
}

export function rate(id: string, correct: boolean, now = Date.now()) {
  const st = load()
  const cur = st[id] ?? { box: 0, dueAt: 0, seen: 0, correct: 0 }
  const nextBox = correct ? Math.min(BOXES, cur.box + 1) : Math.max(0, cur.box - 1)
  st[id] = {
    box: nextBox,
    dueAt: now + INTERVALS[nextBox],
    seen: cur.seen + 1,
    correct: cur.correct + (correct ? 1 : 0),
  }
  save(st)
}

export function stats(ids: string[]) {
  const st = load()
  let seen = 0
  let known = 0
  for (const id of ids) {
    const s = st[id]
    if (!s) continue
    seen += 1
    if (s.box >= 3) known += 1
  }
  return { total: ids.length, seen, known }
}

export function reset() {
  save({})
}
