import { AlertTriangle, ArrowLeft, Calendar, Shield } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { getTopic, getWarStory } from '../content'
import { useRouteMeta } from '../lib/meta'

export function WarStoryPage() {
  const { slug } = useParams<{ slug: string }>()
  const story = slug ? getWarStory(slug) : undefined

  useRouteMeta({
    title: story?.title ?? 'War story',
    description: story?.summary,
    image: story ? `/og/story/${story.slug}.svg` : undefined,
  })

  if (!story) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted">Story not found.</p>
        <Link to="/stories" className="btn mt-4">
          <ArrowLeft size={16} /> Back
        </Link>
      </div>
    )
  }

  const Body = story.Component
  const prevented = (story.preventedBy ?? [])
    .map((s) => getTopic(s))
    .filter((t): t is NonNullable<typeof t> => t !== undefined)

  return (
    <article className="mx-auto max-w-3xl">
      <div className="mb-6">
        <Link to="/stories" className="text-sm text-muted hover:text-text">
          <ArrowLeft size={14} className="inline" /> All war stories
        </Link>
      </div>

      <header className="mb-6 border-b border-border pb-6">
        <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Calendar size={12} /> {story.date}
          </span>
          <span>·</span>
          <span>{story.company}</span>
          {story.tags?.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
        <h1 className="text-3xl font-bold">{story.title}</h1>
        {story.impact && (
          <p className="mt-3 flex items-start gap-2 text-sm text-bad">
            <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
            <span>{story.impact}</span>
          </p>
        )}
      </header>

      <div className="prose-topic">
        <Body />
      </div>

      {prevented.length > 0 && (
        <section className="mt-10 border-t border-border pt-6">
          <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted">
            <Shield size={14} /> Topics that cover prevention
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {prevented.map((t) => (
              <Link
                key={t.slug}
                to={`/topic/${t.slug}`}
                className="group flex items-center justify-between rounded-xl border border-border bg-surface p-4 transition hover:border-accent"
              >
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted">{t.level}</div>
                  <div className="mt-1 font-semibold group-hover:text-accent">{t.title}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
