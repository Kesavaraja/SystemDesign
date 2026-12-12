import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getJourney, partsForJourney, topics } from '../content'
import { isPartRead } from '../lib/progress'
import { useRouteMeta } from '../lib/meta'
import type { Topic } from '../types'

export function JourneyPage() {
  const { slug } = useParams<{ slug: string }>()
  const journey = slug ? getJourney(slug) : undefined
  const parts = useMemo(() => (slug ? partsForJourney(slug) : []), [slug])
  const [readSet, setReadSet] = useState<Set<string>>(new Set())

  useRouteMeta({
    title: journey?.title ?? 'Journey',
    description: journey?.subtitle,
    image: journey ? `/og/journey/${journey.slug}.svg` : undefined,
  })

  useEffect(() => {
    if (!slug) return
    const read = new Set<string>()
    for (const p of parts) {
      if (isPartRead(slug, p.slug)) read.add(p.slug)
    }
    setReadSet(read)
  }, [slug, parts])

  const linkedTopics: Topic[] = useMemo(() => {
    if (!journey?.topicsUsed) return []
    return journey.topicsUsed
      .map((s) => topics.find((t) => t.slug === s))
      .filter((t): t is Topic => Boolean(t))
  }, [journey])

  if (!journey) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted">Journey not found.</p>
        <Link to="/journeys" className="btn mt-4">
          <ArrowLeft size={16} /> Back to journeys
        </Link>
      </div>
    )
  }

  const Body = journey.Component

  return (
    <article className="mx-auto max-w-3xl">
      <div className="mb-10">
        <Link to="/journeys" className="text-xs text-muted/70 hover:text-muted">
          <ArrowLeft size={12} className="inline" /> Journeys
        </Link>
      </div>

      <header className="mb-10">
        <p className="mb-3 text-xs uppercase tracking-widest text-muted/70">
          A developer journey · {journey.duration} · {journey.finalScale}
        </p>
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{journey.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">{journey.subtitle}</p>
      </header>

      <div className="prose-topic">
        <Body />
      </div>

      {parts.length > 0 && (
        <section className="mt-12">
          <p className="mb-4 text-xs uppercase tracking-widest text-muted/70">The 12 parts</p>
          <ol className="space-y-2">
            {parts.map((p) => (
              <li key={p.slug}>
                <Link
                  to={`/journey/${journey.slug}/${p.slug}`}
                  className="group flex items-start gap-4 rounded-lg border border-border/60 px-4 py-3 transition hover:border-accent"
                >
                  <span className="mt-0.5 flex w-8 shrink-0 items-center justify-end gap-1 font-mono text-sm text-muted/70">
                    {readSet.has(p.slug) && (
                      <Check size={12} className="text-accent/70" aria-label="Read" />
                    )}
                    {String(p.part).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium leading-snug group-hover:text-accent">
                      {p.title}
                    </div>
                    <div className="mt-1 text-sm text-muted">{p.chirpMoment}</div>
                  </div>
                  <ArrowRight
                    size={14}
                    className="mt-1 shrink-0 text-muted/60 transition group-hover:text-accent"
                  />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      {linkedTopics.length > 0 && (
        <section className="mt-12 border-t border-border/40 pt-8">
          <p className="mb-4 text-xs uppercase tracking-widest text-muted/70">
            Topics the journey touches
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {linkedTopics.map((t) => (
              <li key={t.slug}>
                <Link to={`/topic/${t.slug}`} className="text-accent hover:underline">
                  {t.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}
