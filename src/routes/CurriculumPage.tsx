import { CheckCircle2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { topicsByLevel } from '../content'
import { useVisitedSet } from '../progress/visited'
import { DifficultyBadge } from '../components/DifficultyBadge'
import { DifficultyFilter, type DifficultyFilterValue } from '../components/DifficultyFilter'
import { DIFFICULTY_RANK, type Difficulty, type Level, type Topic } from '../types'

const columns: { key: Level; title: string; sub: string }[] = [
  { key: 'SD', title: 'System Design', sub: 'the why' },
  { key: 'HLD', title: 'High-Level Design', sub: 'the how' },
  { key: 'LLD', title: 'Low-Level Design', sub: 'the concrete' },
]

function matches(
  topic: Topic,
  q: string,
  tag: string | null,
  difficulty: DifficultyFilterValue,
): boolean {
  if (tag && !(topic.tags ?? []).includes(tag)) return false
  if (difficulty !== 'All' && topic.difficulty !== difficulty) return false
  if (!q) return true
  const hay = [topic.title, topic.summary ?? '', (topic.tags ?? []).join(' ')]
    .join(' ')
    .toLowerCase()
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => hay.includes(term))
}

export function CurriculumPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  const [activeTag, setActiveTag] = useState<string | null>(() => searchParams.get('tag'))
  const [difficulty, setDifficulty] = useState<DifficultyFilterValue>(() => {
    const d = searchParams.get('difficulty')
    return d === 'Beginner' || d === 'Intermediate' || d === 'Expert' ? d : 'All'
  })
  const [sortBy, setSortBy] = useState<'default' | 'difficulty'>('default')
  const [hideRead, setHideRead] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const { visited, count: visitedCount } = useVisitedSet()

  useEffect(() => {
    const next = new URLSearchParams()
    if (query) next.set('q', query)
    if (activeTag) next.set('tag', activeTag)
    if (difficulty !== 'All') next.set('difficulty', difficulty)
    setSearchParams(next, { replace: true })
  }, [query, activeTag, difficulty, setSearchParams])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const active = document.activeElement
      const isTyping =
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        (active as HTMLElement | null)?.isContentEditable
      if (e.key === '/' && !isTyping) {
        e.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
      } else if (e.key === 'Escape' && active === searchRef.current) {
        setQuery('')
        setActiveTag(null)
        searchRef.current?.blur()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const grouped: Record<Level, Topic[]> = {
    SD: topicsByLevel('SD'),
    HLD: topicsByLevel('HLD'),
    LLD: topicsByLevel('LLD'),
  }

  const allTags = useMemo(() => {
    const seen = new Map<string, number>()
    for (const level of ['SD', 'HLD', 'LLD'] as Level[]) {
      for (const t of grouped[level]) {
        for (const tag of t.tags ?? []) {
          seen.set(tag, (seen.get(tag) ?? 0) + 1)
        }
      }
    }
    return [...seen.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  }, [grouped])

  const applyFilters = (list: Topic[]) => {
    const out = list.filter(
      (t) => matches(t, query, activeTag, difficulty) && (!hideRead || !visited.has(t.slug)),
    )
    if (sortBy === 'difficulty') {
      out.sort((a, b) => {
        const ra = a.difficulty ? DIFFICULTY_RANK[a.difficulty] : 99
        const rb = b.difficulty ? DIFFICULTY_RANK[b.difficulty] : 99
        return ra - rb || a.title.localeCompare(b.title)
      })
    }
    return out
  }

  const filtered: Record<Level, Topic[]> = {
    SD: applyFilters(grouped.SD),
    HLD: applyFilters(grouped.HLD),
    LLD: applyFilters(grouped.LLD),
  }

  const difficultyCounts = useMemo(() => {
    const c: Partial<Record<DifficultyFilterValue, number>> = {
      All: grouped.SD.length + grouped.HLD.length + grouped.LLD.length,
    }
    for (const lvl of ['SD', 'HLD', 'LLD'] as Level[]) {
      for (const t of grouped[lvl]) {
        if (!t.difficulty) continue
        c[t.difficulty] = (c[t.difficulty] ?? 0) + 1
      }
    }
    return c
  }, [grouped])

  const totalShown = filtered.SD.length + filtered.HLD.length + filtered.LLD.length
  const totalAll = grouped.SD.length + grouped.HLD.length + grouped.LLD.length
  const activeFilter = query || activeTag || hideRead || difficulty !== 'All'
  const progressPct = totalAll > 0 ? Math.round((visitedCount / totalAll) * 100) : 0

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-3xl font-bold">The curriculum</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Three rungs, one ladder. Each HLD topic carries explicit next-level links to the LLD patterns that
          implement it. Click any card to open the full lesson with pros, cons, and a real-world anchor.
        </p>
        {visitedCount > 0 && (
          <div className="mt-4 flex items-center gap-3">
            <div className="h-1.5 w-full max-w-sm overflow-hidden rounded-full border border-border bg-border/20">
              <div
                className="h-full bg-accent transition-[width] duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-xs text-muted">
              {visitedCount} of {totalAll} read · {progressPct}%
            </span>
          </div>
        )}
      </header>

      <div className="mb-6 space-y-3">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${totalAll} topics — title, summary, or tag  ·  press /`}
              className="w-full rounded-lg border border-border bg-transparent px-4 py-2 pr-12 text-sm outline-none focus:border-accent"
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-border px-1.5 py-0.5 text-[10px] text-muted">
              /
            </kbd>
          </div>
          {visitedCount > 0 && (
            <button
              onClick={() => setHideRead((v) => !v)}
              className={`rounded-lg border px-3 py-2 text-xs transition ${
                hideRead
                  ? 'border-accent text-accent'
                  : 'border-border text-muted hover:border-accent hover:text-accent'
              }`}
              title={hideRead ? 'Show all topics' : 'Hide topics you have already read'}
            >
              {hideRead ? 'Showing unread' : 'Hide read'}
            </button>
          )}
          {activeFilter && (
            <button
              onClick={() => {
                setQuery('')
                setActiveTag(null)
                setHideRead(false)
                setDifficulty('All')
                setSortBy('default')
              }}
              className="rounded-lg border border-border px-3 py-2 text-xs text-muted transition hover:border-accent hover:text-accent"
            >
              Clear
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <DifficultyFilter value={difficulty} onChange={setDifficulty} counts={difficultyCounts} />
          <div className="inline-flex items-center gap-1 rounded-lg border border-border/60 p-0.5 text-xs">
            <span className="px-2 text-muted/70">Sort</span>
            <button
              type="button"
              onClick={() => setSortBy('default')}
              className={`rounded-md px-2.5 py-1 ${sortBy === 'default' ? 'bg-accent/15 text-accent' : 'text-muted hover:text-foreground'}`}
            >
              Curriculum order
            </button>
            <button
              type="button"
              onClick={() => setSortBy('difficulty')}
              className={`rounded-md px-2.5 py-1 ${sortBy === 'difficulty' ? 'bg-accent/15 text-accent' : 'text-muted hover:text-foreground'}`}
            >
              By difficulty
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {allTags.slice(0, 20).map(([tag, count]) => (
            <button
              key={tag}
              onClick={() => setActiveTag(activeTag === tag ? null : tag)}
              className={`chip text-xs transition ${
                activeTag === tag
                  ? 'bg-accent text-black'
                  : 'text-muted hover:text-accent'
              }`}
            >
              {tag} <span className="opacity-60">· {count}</span>
            </button>
          ))}
        </div>
        {activeFilter && (
          <div className="text-xs text-muted">
            Showing {totalShown} of {totalAll} topics
            {activeTag && (
              <>
                {' '}· tag <span className="text-accent">{activeTag}</span>
              </>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {columns.map((col) => (
          <section key={col.key} className="space-y-3">
            <header className="mb-1">
              <span className="chip text-accent">
                {col.key} · {filtered[col.key].length}
                {activeFilter && filtered[col.key].length !== grouped[col.key].length && (
                  <span className="opacity-60"> / {grouped[col.key].length}</span>
                )}
              </span>
              <h2 className="mt-2 text-lg font-semibold">{col.title}</h2>
              <p className="text-xs text-muted">{col.sub}</p>
            </header>
            {filtered[col.key].map((t) => {
              const isRead = visited.has(t.slug)
              return (
              <Link
                key={t.slug}
                to={`/topic/${t.slug}`}
                className={`group block card transition hover:border-accent ${
                  isRead ? 'opacity-70 hover:opacity-100' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-semibold group-hover:underline">{t.title}</div>
                  <div className="flex shrink-0 items-start gap-1.5">
                    <DifficultyBadge difficulty={t.difficulty as Difficulty | undefined} size="sm" />
                    {isRead && (
                      <CheckCircle2
                        size={14}
                        className="mt-1 text-accent"
                        aria-label="Read"
                      />
                    )}
                  </div>
                </div>
                {t.summary && <p className="mt-1 text-sm text-muted line-clamp-3">{t.summary}</p>}
                {t.tags && t.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {t.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="text-[10px] text-muted opacity-60">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
                {t.nextLevel && t.nextLevel.length > 0 && (
                  <div className="mt-2 text-xs text-muted">
                    Links to {t.nextLevel.length} next-level pattern{t.nextLevel.length === 1 ? '' : 's'}
                  </div>
                )}
              </Link>
              )
            })}
            {filtered[col.key].length === 0 && (
              <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted">
                {activeFilter ? 'No matches.' : 'Coming soon.'}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
