import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { topics } from '../content'
import { DifficultyBadge } from '../components/DifficultyBadge'
import { DifficultyFilter, type DifficultyFilterValue } from '../components/DifficultyFilter'

export function GlossaryPage() {
  const [filter, setFilter] = useState<DifficultyFilterValue>('All')

  const counts = useMemo(() => {
    const c: Partial<Record<DifficultyFilterValue, number>> = { All: topics.length }
    for (const t of topics) {
      if (!t.difficulty) continue
      c[t.difficulty] = (c[t.difficulty] ?? 0) + 1
    }
    return c
  }, [])

  const sorted = useMemo(() => {
    const list = filter === 'All' ? topics : topics.filter((t) => t.difficulty === filter)
    return [...list].sort((a, b) => a.title.localeCompare(b.title))
  }, [filter])

  const byLetter = useMemo(() => {
    const map = new Map<string, typeof sorted>()
    for (const t of sorted) {
      const key = (t.title[0] ?? '#').toUpperCase()
      const normalized = /[A-Z]/.test(key) ? key : '#'
      if (!map.has(normalized)) map.set(normalized, [])
      map.get(normalized)!.push(t)
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b))
  }, [sorted])

  const letters = byLetter.map(([l]) => l)

  return (
    <article className="mx-auto max-w-3xl">
      <header className="mb-10">
        <p className="mb-3 text-xs uppercase tracking-widest text-muted/70">Glossary</p>
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Every term, one line each</h1>
        <p className="mt-4 text-base text-muted">
          Short definitions. Click through for the real explanation.
        </p>
      </header>

      <div className="mb-6">
        <DifficultyFilter value={filter} onChange={setFilter} counts={counts} />
      </div>

      <nav className="mb-10 flex flex-wrap gap-2 border-y border-border/40 py-3 text-sm">
        {letters.map((l) => (
          <a key={l} href={`#letter-${l}`} className="text-muted hover:text-accent">
            {l}
          </a>
        ))}
        {letters.length === 0 && (
          <span className="text-muted/60">No topics match this filter.</span>
        )}
      </nav>

      <div className="space-y-10">
        {byLetter.map(([letter, group]) => (
          <section key={letter} id={`letter-${letter}`}>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted">
              {letter}
            </h2>
            <ul className="space-y-3">
              {group.map((t) => (
                <li key={t.slug} className="text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/topic/${t.slug}`} className="font-medium text-text hover:text-accent">
                      {t.title}
                    </Link>
                    <span className="text-xs text-muted/60">· {t.level}</span>
                    <DifficultyBadge difficulty={t.difficulty} size="sm" />
                  </div>
                  {t.summary && (
                    <p className="mt-1 leading-relaxed text-muted">{t.summary}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  )
}
