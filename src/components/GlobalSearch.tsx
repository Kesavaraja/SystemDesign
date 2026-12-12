import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import {
  journeyParts,
  journeys,
  topics,
  warStories,
  getRawTopicSource,
} from '../content'
import type { Difficulty } from '../types'
import { DifficultyBadge } from './DifficultyBadge'

function bodyText(rawPath: string): string {
  const raw = getRawTopicSource(rawPath)
  if (!raw) return ''
  return raw
    .replace(/^---[\s\S]*?---\s*/m, '')
    .replace(/`+[^`]*`+/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_>\[\]()\-|]/g, ' ')
    .toLowerCase()
}

type ResultKind = 'topic' | 'part' | 'story'

interface SearchResult {
  kind: ResultKind
  title: string
  subtitle: string
  titleLower: string
  subtitleLower: string
  bodyLower: string
  difficulty?: Difficulty
  to: string
}

function buildIndex(): SearchResult[] {
  const out: SearchResult[] = []
  for (const t of topics) {
    const subtitle = `${t.level}${t.summary ? ' · ' + t.summary : ''}`
    out.push({
      kind: 'topic',
      title: t.title,
      subtitle,
      titleLower: t.title.toLowerCase(),
      subtitleLower: [t.summary ?? '', (t.tags ?? []).join(' ')].join(' ').toLowerCase(),
      bodyLower: '',
      difficulty: t.difficulty,
      to: `/topic/${t.slug}`,
    })
  }
  for (const p of journeyParts) {
    const j = journeys.find((x) => x.slug === p.journey)
    out.push({
      kind: 'part',
      title: `${j?.product ?? p.journey} · Part ${p.part}: ${p.title}`,
      subtitle: p.chirpMoment,
      titleLower: `${p.title} ${j?.product ?? ''} ${j?.title ?? ''}`.toLowerCase(),
      subtitleLower: p.chirpMoment.toLowerCase(),
      bodyLower: bodyText(p.rawPath),
      to: `/journey/${p.journey}/${p.slug}`,
    })
  }
  for (const s of warStories) {
    out.push({
      kind: 'story',
      title: s.title,
      subtitle: `${s.company} · ${s.summary}`,
      titleLower: `${s.title} ${s.company}`.toLowerCase(),
      subtitleLower: [s.summary, (s.tags ?? []).join(' ')].join(' ').toLowerCase(),
      bodyLower: '',
      to: `/story/${s.slug}`,
    })
  }
  return out
}

const INDEX = buildIndex()

function scoreResult(r: SearchResult, needle: string): number {
  let score = 0
  if (r.titleLower.includes(needle)) score += 10
  if (r.subtitleLower.includes(needle)) score += 5
  if (r.bodyLower.includes(needle)) score += 1
  return score
}

function search(q: string): { topics: SearchResult[]; parts: SearchResult[]; stories: SearchResult[] } {
  const needle = q.trim().toLowerCase()
  if (needle.length < 2) return { topics: [], parts: [], stories: [] }
  const scored: { r: SearchResult; score: number }[] = []
  for (const r of INDEX) {
    const score = scoreResult(r, needle)
    if (score > 0) scored.push({ r, score })
  }
  scored.sort((a, b) => b.score - a.score || a.r.title.localeCompare(b.r.title))
  const take = (kind: ResultKind) =>
    scored.filter((x) => x.r.kind === kind).slice(0, 8).map((x) => x.r)
  return {
    topics: take('topic'),
    parts: take('part'),
    stories: take('story'),
  }
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [cursor, setCursor] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const active = document.activeElement
      const isTyping =
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        (active as HTMLElement | null)?.isContentEditable

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((v) => !v)
        return
      }
      if (open && e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
        return
      }
      if (!isTyping && !open && e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        // let page-local / handlers run; do nothing
      }
    }
    function onOpen() {
      setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('designladder:openSearch', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('designladder:openSearch', onOpen)
    }
  }, [open])

  useEffect(() => {
    if (open) {
      setQ('')
      setCursor(0)
      setTimeout(() => inputRef.current?.focus(), 0)
    }
  }, [open])

  const groups = useMemo(() => search(q), [q])
  const flat: SearchResult[] = useMemo(
    () => [...groups.topics, ...groups.parts, ...groups.stories],
    [groups],
  )

  function go(r: SearchResult) {
    setOpen(false)
    navigate(r.to)
  }

  function onInputKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setCursor((c) => Math.min(c + 1, Math.max(0, flat.length - 1)))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setCursor((c) => Math.max(0, c - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const target = flat[cursor]
      if (target) go(target)
    }
  }

  if (!open) return null

  const renderGroup = (label: string, items: SearchResult[], offset: number) => {
    if (items.length === 0) return null
    return (
      <div className="mb-3 last:mb-0">
        <p className="mb-1 px-2 text-[10px] uppercase tracking-widest text-muted/60">{label}</p>
        <ul>
          {items.map((r, i) => {
            const flatIndex = offset + i
            const active = flatIndex === cursor
            return (
              <li key={`${r.kind}-${r.to}`}>
                <button
                  type="button"
                  onMouseEnter={() => setCursor(flatIndex)}
                  onClick={() => go(r)}
                  className={`block w-full rounded-md px-2 py-1.5 text-left text-sm transition ${
                    active ? 'bg-accentSoft text-text' : 'text-muted hover:text-text'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium text-text">{r.title}</span>
                    {r.kind === 'topic' && (
                      <DifficultyBadge difficulty={r.difficulty} size="sm" />
                    )}
                  </div>
                  <div className="truncate text-xs text-muted/80">{r.subtitle}</div>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  const topicsOffset = 0
  const partsOffset = groups.topics.length
  const storiesOffset = partsOffset + groups.parts.length

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-24"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl rounded-xl border border-border bg-bg p-4 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center gap-2">
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setCursor(0)
            }}
            onKeyDown={onInputKey}
            placeholder="Search topics, parts, war stories…"
            className="w-full rounded-md border border-border/60 bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <button
            onClick={() => setOpen(false)}
            aria-label="Close search"
            className="rounded p-1 text-muted transition hover:text-text"
          >
            <X size={16} />
          </button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto">
          {q.trim() === '' ? (
            <p className="px-2 py-6 text-center text-xs text-muted/70">
              Start typing. Try "circuit breaker", "1:47", "Suresh", "sharding".
            </p>
          ) : flat.length === 0 ? (
            <p className="px-2 py-6 text-center text-xs text-muted/70">No matches.</p>
          ) : (
            <>
              {renderGroup('Topics', groups.topics, topicsOffset)}
              {renderGroup('Journey parts', groups.parts, partsOffset)}
              {renderGroup('War stories', groups.stories, storiesOffset)}
            </>
          )}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-border/40 pt-2 text-[10px] text-muted/60">
          <span>
            <kbd className="rounded border border-border/60 px-1">↑</kbd>{' '}
            <kbd className="rounded border border-border/60 px-1">↓</kbd> to navigate
          </span>
          <span>
            <kbd className="rounded border border-border/60 px-1">Enter</kbd> to open{' '}
            <kbd className="ml-2 rounded border border-border/60 px-1">Esc</kbd> to close
          </span>
        </div>
      </div>
    </div>
  )
}
