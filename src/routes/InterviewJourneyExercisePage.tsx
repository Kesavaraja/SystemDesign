import { ArrowLeft, Clock } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DifficultyBadge } from '../components/DifficultyBadge'
import { getInterviewExercise, getJourney } from '../content'

function parseRef(ref: string): { journeySlug: string; partSlug: string } | undefined {
  const [journeySlug, partSlug] = ref.split(':')
  if (!journeySlug || !partSlug) return undefined
  return { journeySlug, partSlug }
}

export function InterviewJourneyExercisePage() {
  const { slug } = useParams<{ slug: string }>()
  const exercise = slug ? getInterviewExercise(slug) : undefined

  const journeyInfo = useMemo(() => {
    if (!exercise) return undefined
    const parsed = parseRef(exercise.journeyRef)
    if (!parsed) return undefined
    const journey = getJourney(parsed.journeySlug)
    return journey ? { parsed, journey } : undefined
  }, [exercise])

  if (!exercise) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-muted">Exercise not found.</p>
        <Link to="/interview/journeys" className="text-accent hover:underline">
          ← Back to journey-grounded exercises
        </Link>
      </div>
    )
  }

  const { Component } = exercise

  return (
    <article className="mx-auto max-w-3xl">
      <Link
        to="/interview/journeys"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted hover:text-accent"
      >
        <ArrowLeft size={14} /> Journey-grounded exercises
      </Link>

      <header className="mb-10 border-b border-border/40 pb-8">
        <p className="mb-2 text-xs uppercase tracking-widest text-accent">
          Exercise · {exercise.level}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-3xl font-bold leading-tight">{exercise.title}</h1>
          <DifficultyBadge difficulty={exercise.difficulty} />
        </div>
        <p className="mt-3 text-lg italic text-muted">{exercise.scenario}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock size={13} />
            {exercise.duration}
          </span>
          {journeyInfo && (
            <span>
              Set inside{' '}
              <Link
                to={`/journey/${journeyInfo.parsed.journeySlug}/${journeyInfo.parsed.partSlug}`}
                className="text-accent hover:underline"
              >
                {journeyInfo.journey.product} · {journeyInfo.parsed.partSlug.replace(/-/g, ' ')}
              </Link>
            </span>
          )}
        </div>
      </header>

      <div className="prose prose-topic max-w-none">
        <Component />
      </div>

      {journeyInfo && (
        <section className="mt-12 border-t border-border/40 pt-6">
          <p className="mb-3 text-xs uppercase tracking-widest text-muted/70">Read the moment first</p>
          <Link
            to={`/journey/${journeyInfo.parsed.journeySlug}/${journeyInfo.parsed.partSlug}`}
            className="group inline-block"
          >
            <span className="text-muted/70">{journeyInfo.journey.product} ·</span>{' '}
            <span className="text-accent group-hover:underline">
              {journeyInfo.parsed.partSlug.replace(/-/g, ' ')}
            </span>
          </Link>
        </section>
      )}
    </article>
  )
}
