import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  getJourney,
  getRawTopicSource,
  getTopic,
  journeyPartsReferencingTopic,
  topics,
} from '../content'
import { DifficultyBadge } from '../components/DifficultyBadge'
import { NextLevelLinks } from '../components/NextLevelLinks'
import { ReadingProgress } from '../components/ReadingProgress'
import { TopicToc, extractToc } from '../components/TopicToc'
import { useRouteMeta } from '../lib/meta'
import { markVisited } from '../progress/visited'
import type { Topic } from '../types'

// Loaded separately, because it brings the whole question bank with it.
const LessonCheck = lazy(() =>
  import('../components/evaluate/LessonCheck').then((m) => ({ default: m.LessonCheck })),
)

function scoreRelated(current: Topic, other: Topic): number {
  if (other.slug === current.slug) return -1
  const a = new Set(current.tags ?? [])
  const b = new Set(other.tags ?? [])
  let shared = 0
  for (const t of b) if (a.has(t)) shared++
  if (shared === 0) return -1
  const levelBonus = other.level === current.level ? 0.5 : 0
  return shared + levelBonus
}

function stripMdx(raw: string): string {
  return raw
    .replace(/^---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_`>|-]+/g, ' ')
}

function readingMinutes(raw: string | undefined): number {
  if (!raw) return 0
  const words = stripMdx(raw).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}

export function TopicPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const topic = slug ? getTopic(slug) : undefined

  useRouteMeta({
    title: topic?.title ?? 'Topic not found',
    description: topic?.summary,
    image: topic ? `/og/topic/${topic.slug}.svg` : undefined,
  })

  const related = useMemo(() => {
    if (!topic) return [] as Topic[]
    return topics
      .map((t) => ({ t, score: scoreRelated(topic, t) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((x) => x.t)
  }, [topic])

  const prerequisiteTopics = useMemo(() => {
    if (!topic?.prerequisites) return [] as Topic[]
    return topic.prerequisites
      .map((slug) => topics.find((t) => t.slug === slug))
      .filter((t): t is Topic => Boolean(t))
  }, [topic])

  const journeyAppearances = useMemo(() => {
    if (!topic) return []
    return journeyPartsReferencingTopic(topic.slug).map((p) => ({
      part: p,
      journey: getJourney(p.journey),
    })).filter((x) => x.journey !== undefined)
  }, [topic])

  const { prev, next, readMin, toc } = useMemo(() => {
    if (!topic) return { prev: undefined, next: undefined, readMin: 0, toc: [] }
    const sameLevel = topics
      .filter((t) => t.level === topic.level)
      .sort((a, b) => a.title.localeCompare(b.title))
    const i = sameLevel.findIndex((t) => t.slug === topic.slug)
    const raw = getRawTopicSource(topic.path)
    return {
      prev: i > 0 ? sameLevel[i - 1] : undefined,
      next: i >= 0 && i < sameLevel.length - 1 ? sameLevel[i + 1] : undefined,
      readMin: readingMinutes(raw),
      toc: extractToc(raw),
    }
  }, [topic])

  useEffect(() => {
    if (!topic) return
    let marked = false
    function mark() {
      if (marked || !topic) return
      marked = true
      markVisited(topic.slug)
    }
    const dwellTimer = window.setTimeout(mark, 45_000)
    function onScroll() {
      const scrollY = window.scrollY
      const height = document.documentElement.scrollHeight - window.innerHeight
      if (height > 0 && scrollY / height >= 0.6) mark()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      window.clearTimeout(dwellTimer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [topic])

  useEffect(() => {
    if (!topic) return
    function onKey(e: KeyboardEvent) {
      const active = document.activeElement
      const isTyping =
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        (active as HTMLElement | null)?.isContentEditable
      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'j' && next) {
        e.preventDefault()
        navigate(`/topic/${next.slug}`)
      } else if (e.key === 'k' && prev) {
        e.preventDefault()
        navigate(`/topic/${prev.slug}`)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [topic, prev, next, navigate])

  if (!topic) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted">Topic not found.</p>
        <Link to="/curriculum" className="btn mt-4">
          <ArrowLeft size={16} /> Back to curriculum
        </Link>
      </div>
    )
  }

  const Body = topic.Component

  return (
    <article className="mx-auto max-w-3xl">
      <ReadingProgress />
      <TopicToc entries={toc} />
      <div className="mb-10">
        <Link to="/curriculum" className="text-xs text-muted/70 hover:text-muted">
          <ArrowLeft size={12} className="inline" /> Curriculum
        </Link>
      </div>

      <header className="mb-10">
        <p className="mb-3 text-xs uppercase tracking-widest text-muted/70">
          {topic.level === 'SD'
            ? 'System Design'
            : topic.level === 'HLD'
              ? 'High-Level Design'
              : 'Low-Level Design'}
          {readMin > 0 && <span> · {readMin} min read</span>}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{topic.title}</h1>
          <DifficultyBadge difficulty={topic.difficulty} />
        </div>
        {topic.summary && (
          <p className="mt-4 text-lg leading-relaxed text-muted">{topic.summary}</p>
        )}
        {prerequisiteTopics.length > 0 && (
          <p className="mt-6 text-sm text-muted">
            Builds on{' '}
            {prerequisiteTopics.map((t, i) => (
              <span key={t.slug}>
                {i > 0 && (i === prerequisiteTopics.length - 1 ? ' and ' : ', ')}
                <Link to={`/topic/${t.slug}`} className="text-accent hover:underline">
                  {t.title}
                </Link>
              </span>
            ))}
            .
          </p>
        )}
      </header>

      <div className="prose-topic">
        <Body />
      </div>

      <Suspense fallback={null}>
        <LessonCheck key={topic.slug} topic={topic.slug} />
      </Suspense>

      {topic.nextLevel && topic.nextLevel.length > 0 && (
        <section className="mt-10 border-t border-border pt-6">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted">Next level</h2>
          <NextLevelLinks refs={topic.nextLevel} />
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-10 border-t border-border pt-6">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted">Related topics</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {related.map((t) => (
              <Link
                key={t.slug}
                to={`/topic/${t.slug}`}
                className="group flex items-start justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm transition hover:border-accent"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="chip text-[10px] text-accent">{t.level}</span>
                    <span className="truncate font-medium">{t.title}</span>
                  </div>
                  {t.summary && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted">{t.summary}</p>
                  )}
                </div>
                <ArrowUpRight
                  size={14}
                  className="shrink-0 text-muted transition group-hover:text-accent"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      {(prev || next) && (
        <nav className="mt-10 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
          {prev ? (
            <Link
              to={`/topic/${prev.slug}`}
              className="group flex items-center gap-3 rounded-lg border border-border px-4 py-3 text-sm transition hover:border-accent"
            >
              <ArrowLeft size={16} className="shrink-0 text-muted group-hover:text-accent" />
              <div className="min-w-0">
                <div className="text-xs text-muted">Previous</div>
                <div className="truncate font-medium group-hover:text-accent">{prev.title}</div>
              </div>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              to={`/topic/${next.slug}`}
              className="group flex items-center justify-end gap-3 rounded-lg border border-border px-4 py-3 text-right text-sm transition hover:border-accent sm:col-start-2"
            >
              <div className="min-w-0">
                <div className="text-xs text-muted">Next</div>
                <div className="truncate font-medium group-hover:text-accent">{next.title}</div>
              </div>
              <ArrowRight size={16} className="shrink-0 text-muted group-hover:text-accent" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}

      {journeyAppearances.length > 0 && (
        <section className="mt-10 border-t border-border/40 pt-6">
          <p className="mb-3 text-xs uppercase tracking-widest text-muted/70">
            Seen in the wild
          </p>
          <ul className="space-y-2 text-sm">
            {journeyAppearances.map(({ part, journey }) => (
              <li key={`${part.journey}-${part.slug}`}>
                <Link
                  to={`/journey/${part.journey}/${part.slug}`}
                  className="group inline-block"
                >
                  <span className="text-muted/70">{journey!.product} ·</span>{' '}
                  <span className="text-accent group-hover:underline">
                    Part {part.part}: {part.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {topic.tags && topic.tags.length > 0 && (
        <p className="mt-10 text-xs text-muted/70">
          Filed under{' '}
          {topic.tags.map((t, i) => (
            <span key={t}>
              {i > 0 && ', '}
              <Link
                to={`/curriculum?tag=${encodeURIComponent(t)}`}
                className="hover:text-muted"
              >
                {t}
              </Link>
            </span>
          ))}
          .
        </p>
      )}
    </article>
  )
}
