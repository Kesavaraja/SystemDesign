import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { journeyParts, topics } from '../content'
import { DIFFICULTY_RANK, type Difficulty, type Level } from '../types'
import { DifficultyBadge } from '../components/DifficultyBadge'
import { DifficultyFilter, type DifficultyFilterValue } from '../components/DifficultyFilter'

const LEVEL_LABELS: Record<Level, string> = {
  SD: 'System Design',
  HLD: 'High-Level Design',
  LLD: 'Low-Level Design',
}

type SortMode = 'alpha' | 'difficulty'

export function TopicsIndexPage() {
  const [filter, setFilter] = useState<DifficultyFilterValue>('All')
  const [sort, setSort] = useState<SortMode>('alpha')

  const partCountBySlug = useMemo(() => {
    const m = new Map<string, number>()
    for (const p of journeyParts) {
      const ts = [p.topic, ...(p.topics ?? [])].filter(Boolean) as string[]
      for (const s of ts) m.set(s, (m.get(s) ?? 0) + 1)
    }
    return m
  }, [])

  const counts = useMemo(() => {
    const c: Partial<Record<DifficultyFilterValue, number>> = { All: topics.length }
    for (const t of topics) {
      if (!t.difficulty) continue
      c[t.difficulty] = (c[t.difficulty] ?? 0) + 1
    }
    return c
  }, [])

  const filtered = useMemo(() => {
    if (filter === 'All') return topics
    return topics.filter((t) => t.difficulty === filter)
  }, [filter])

  const grouped = useMemo(() => {
    const out: Record<Level, typeof topics> = { SD: [], HLD: [], LLD: [] }
    for (const t of filtered) out[t.level].push(t)
    const cmp =
      sort === 'alpha'
        ? (a: (typeof topics)[number], b: (typeof topics)[number]) =>
            a.title.localeCompare(b.title)
        : (a: (typeof topics)[number], b: (typeof topics)[number]) => {
            const ra = a.difficulty ? DIFFICULTY_RANK[a.difficulty] : 99
            const rb = b.difficulty ? DIFFICULTY_RANK[b.difficulty] : 99
            return ra - rb || a.title.localeCompare(b.title)
          }
    for (const k of Object.keys(out) as Level[]) {
      out[k].sort(cmp)
    }
    return out
  }, [filtered, sort])

  const levels: Level[] = ['SD', 'HLD', 'LLD']

  return (
    <article className="mx-auto max-w-4xl">
      <header className="mb-10">
        <p className="mb-3 text-xs uppercase tracking-widest text-muted/70">All topics</p>
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
          Every topic, grouped by level
        </h1>
        <p className="mt-4 text-base text-muted">
          A small number in parentheses means that topic appears in a journey. Follow the number
          back to the moment.
        </p>
      </header>

      <div className="mb-8 flex flex-wrap items-center gap-4">
        <DifficultyFilter value={filter} onChange={setFilter} counts={counts} />
        <div className="inline-flex items-center gap-1 rounded-lg border border-border/60 p-0.5 text-xs">
          <span className="px-2 text-muted/70">Sort</span>
          <button
            type="button"
            onClick={() => setSort('alpha')}
            className={`rounded-md px-2.5 py-1 ${sort === 'alpha' ? 'bg-accent/15 text-accent' : 'text-muted hover:text-foreground'}`}
          >
            A–Z
          </button>
          <button
            type="button"
            onClick={() => setSort('difficulty')}
            className={`rounded-md px-2.5 py-1 ${sort === 'difficulty' ? 'bg-accent/15 text-accent' : 'text-muted hover:text-foreground'}`}
          >
            By difficulty
          </button>
        </div>
      </div>

      <div className="space-y-10">
        {levels.map((level) => {
          const list = grouped[level]
          if (list.length === 0) return null
          return (
            <section key={level}>
              <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted">
                {LEVEL_LABELS[level]}{' '}
                <span className="font-normal text-muted/60">· {list.length}</span>
              </h2>
              <ul className="flex flex-wrap gap-x-4 gap-y-3 text-sm">
                {list.map((t) => {
                  const count = partCountBySlug.get(t.slug) ?? 0
                  return (
                    <li key={t.slug} className="flex items-center gap-1.5">
                      <Link to={`/topic/${t.slug}`} className="text-muted hover:text-accent">
                        {t.title}
                      </Link>
                      {count > 0 && (
                        <span className="text-xs text-accent/80">({count})</span>
                      )}
                      <DifficultyBadge difficulty={t.difficulty as Difficulty | undefined} size="sm" />
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </article>
  )
}
