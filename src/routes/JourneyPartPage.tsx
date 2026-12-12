import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  getJourney,
  getJourneyPart,
  getRawTopicSource,
  partsForJourney,
  topics,
} from '../content'
import { ReadingProgress } from '../components/ReadingProgress'
import { TopicToc, extractToc } from '../components/TopicToc'
import { EndOfPartCheck } from '../components/EndOfPartCheck'
import { markPartRead } from '../lib/progress'
import { useRouteMeta } from '../lib/meta'
import type { Topic } from '../types'

export function JourneyPartPage() {
  const { slug, partSlug } = useParams<{ slug: string; partSlug: string }>()
  const journey = slug ? getJourney(slug) : undefined
  const part = slug && partSlug ? getJourneyPart(slug, partSlug) : undefined
  const parts = useMemo(() => (slug ? partsForJourney(slug) : []), [slug])

  useRouteMeta({
    title: part ? `${part.title} — ${journey?.product ?? ''}`.trim() : 'Journey part',
    description: part?.chirpMoment,
    image:
      slug && partSlug ? `/og/journey/${slug}/${partSlug}.svg` : undefined,
  })

  const toc = useMemo(() => {
    if (!part) return []
    return extractToc(getRawTopicSource(part.path))
  }, [part])

  const linkedTopics: Topic[] = useMemo(() => {
    if (!part?.topics) return []
    return part.topics
      .map((s) => topics.find((t) => t.slug === s))
      .filter((t): t is Topic => Boolean(t))
  }, [part])

  const idx = useMemo(
    () => (part ? parts.findIndex((p) => p.slug === part.slug) : -1),
    [parts, part],
  )
  const prev = idx > 0 ? parts[idx - 1] : null
  const next = idx >= 0 && idx < parts.length - 1 ? parts[idx + 1] : null

  // Mark as read when the reader scrolls past 75%.
  useEffect(() => {
    if (!journey || !part) return
    function onScroll() {
      const doc = document.documentElement
      const scrolled = window.scrollY + window.innerHeight
      const total = doc.scrollHeight
      if (total > 0 && scrolled / total >= 0.75) {
        markPartRead(journey!.slug, part!.slug)
        window.removeEventListener('scroll', onScroll)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [journey, part])

  // Preload next part when idle.
  useEffect(() => {
    if (!next) return
    const trigger = () => {
      // Touch the component to let Vite warm its module graph.
      void next.Component
    }
    const ric = (
      window as typeof window & {
        requestIdleCallback?: (cb: () => void) => number
      }
    ).requestIdleCallback
    if (typeof ric === 'function') {
      const handle = ric(trigger)
      return () => {
        const cic = (
          window as typeof window & {
            cancelIdleCallback?: (h: number) => void
          }
        ).cancelIdleCallback
        if (typeof cic === 'function') cic(handle)
      }
    }
    const timer = window.setTimeout(trigger, 1500)
    return () => window.clearTimeout(timer)
  }, [next])

  if (!journey || !part) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted">Journey part not found.</p>
        <Link to="/journeys" className="btn mt-4">
          <ArrowLeft size={16} /> Back to journeys
        </Link>
      </div>
    )
  }

  const Body = part.Component

  return (
    <article className="mx-auto max-w-3xl">
      <ReadingProgress />
      <TopicToc entries={toc} />

      <div className="mb-10">
        <Link
          to={`/journey/${journey.slug}`}
          className="text-xs text-muted/70 hover:text-muted"
        >
          <ArrowLeft size={12} className="inline" /> {journey.title}
        </Link>
      </div>

      <header className="mb-10">
        <p className="mb-3 text-xs uppercase tracking-widest text-muted/70">
          Part {part.part} of {parts.length} · {part.readingTimeMinutes} min read
        </p>
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{part.title}</h1>
        <p className="mt-4 border-l-2 border-accent/60 pl-4 text-lg italic leading-relaxed text-muted">
          {part.chirpMoment}
        </p>
      </header>

      {prev && (
        <Link
          to={`/journey/${journey.slug}/${prev.slug}`}
          className="mb-8 block text-xs italic leading-relaxed text-muted/70 hover:text-muted"
        >
          ← Part {prev.part}: <span className="not-italic">Previously —</span>{' '}
          {prev.chirpMoment}
        </Link>
      )}

      <div className="prose-topic">
        <Body />
      </div>

      {part.checkQuestion && <EndOfPartCheck question={part.checkQuestion} />}

      {linkedTopics.length > 0 && (
        <section className="mt-12 border-t border-border/40 pt-6">
          <p className="mb-3 text-xs uppercase tracking-widest text-muted/70">
            Go deeper on this part's topics
          </p>
          <ul className="space-y-2">
            {linkedTopics.map((t) => (
              <li key={t.slug}>
                <Link
                  to={`/topic/${t.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-lg border border-border/60 px-4 py-3 transition hover:border-accent"
                >
                  <div className="min-w-0">
                    <div className="font-medium group-hover:text-accent">{t.title}</div>
                    {t.summary && (
                      <div className="mt-0.5 line-clamp-1 text-xs text-muted">{t.summary}</div>
                    )}
                  </div>
                  <ArrowRight
                    size={14}
                    className="shrink-0 text-muted/60 transition group-hover:text-accent"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(prev || next) && (
        <nav className="mt-10 grid gap-3 border-t border-border/40 pt-6 sm:grid-cols-2">
          {prev ? (
            <Link
              to={`/journey/${journey.slug}/${prev.slug}`}
              className="group flex items-center gap-3 rounded-lg border border-border px-4 py-3 text-sm transition hover:border-accent"
            >
              <ArrowLeft size={16} className="shrink-0 text-muted group-hover:text-accent" />
              <div className="min-w-0">
                <div className="text-xs text-muted">Previous · Part {prev.part}</div>
                <div className="truncate font-medium group-hover:text-accent">{prev.title}</div>
              </div>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              to={`/journey/${journey.slug}/${next.slug}`}
              className="group flex items-center justify-end gap-3 rounded-lg border border-border px-4 py-3 text-right text-sm transition hover:border-accent sm:col-start-2"
            >
              <div className="min-w-0">
                <div className="text-xs text-muted">Next · Part {next.part}</div>
                <div className="truncate font-medium group-hover:text-accent">{next.title}</div>
              </div>
              <ArrowRight size={16} className="shrink-0 text-muted group-hover:text-accent" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </article>
  )
}
