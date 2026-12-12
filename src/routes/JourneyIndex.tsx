import { ArrowRight, BookMarked, Clock, Milestone, BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'
import { journeys } from '../content'
import { EmptyState } from '../components/EmptyState'

export function JourneyIndex() {
  return (
    <div>
      <header className="mb-8">
        <p className="mb-2 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-accent">
          <BookMarked size={14} /> Learn in context
        </p>
        <h1 className="text-3xl font-bold">Journeys</h1>
        <p className="mt-2 max-w-2xl text-muted">
          A developer builds a product and hits every scaling wall. Each chapter links to the topic
          that solved it — so you see <em>when</em> each pattern earns its keep, not just{' '}
          <em>what</em> it does.
        </p>
      </header>

      <div className="space-y-5">
        {journeys.map((j) => (
          <Link
            key={j.slug}
            to={`/journey/${j.slug}`}
            className="group block card transition hover:border-accent"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold group-hover:underline">{j.title}</h2>
              <ArrowRight
                size={16}
                className="mt-1 shrink-0 text-muted transition group-hover:text-accent"
              />
            </div>
            <p className="mt-2 text-sm text-muted">{j.subtitle}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
              <span className="inline-flex items-center gap-1">
                <Milestone size={12} /> {j.product}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock size={12} /> {j.duration}
              </span>
              <span>
                <strong className="text-text">{j.finalScale}</strong>
              </span>
              {j.topicsUsed && (
                <span>
                  Threads through <strong className="text-text">{j.topicsUsed.length}</strong>{' '}
                  topics
                </span>
              )}
            </div>
          </Link>
        ))}
        {journeys.length === 0 && (
          <EmptyState
            icon={<BookOpen size={28} />}
            title="No journeys yet"
            hint="A journey ties patterns to the moments that forced them. New ones land as the curriculum grows."
          />
        )}
      </div>
    </div>
  )
}
