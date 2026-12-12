import { ArrowRight, Clock } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DifficultyBadge } from '../components/DifficultyBadge'
import { DifficultyFilter, type DifficultyFilterValue } from '../components/DifficultyFilter'
import { SearchBar, matchesQuery } from '../components/SearchBar'
import { getJourney, interviewExercises } from '../content'

function parseRef(ref: string): { journeySlug: string; partSlug: string } | undefined {
  const [journeySlug, partSlug] = ref.split(':')
  if (!journeySlug || !partSlug) return undefined
  return { journeySlug, partSlug }
}

export function InterviewJourneysIndex() {
  const [query, setQuery] = useState('')
  const [difficulty, setDifficulty] = useState<DifficultyFilterValue>('All')

  const enriched = useMemo(() => {
    return interviewExercises.map((e) => {
      const parsed = parseRef(e.journeyRef)
      const journey = parsed ? getJourney(parsed.journeySlug) : undefined
      return { exercise: e, parsed, journeyProduct: journey?.product }
    })
  }, [])

  const counts = useMemo(() => {
    const c: Partial<Record<DifficultyFilterValue, number>> = {
      All: enriched.length,
    }
    for (const { exercise } of enriched) {
      c[exercise.difficulty] = (c[exercise.difficulty] ?? 0) + 1
    }
    return c
  }, [enriched])

  const filtered = enriched.filter(
    ({ exercise, journeyProduct }) =>
      matchesQuery([exercise.title, exercise.scenario, exercise.level, journeyProduct ?? ''], query) &&
      (difficulty === 'All' || exercise.difficulty === difficulty),
  )

  return (
    <div>
      <header className="mb-8">
        <p className="mb-2 text-xs uppercase tracking-widest text-accent">
          Interview exercises
        </p>
        <h1 className="text-3xl font-bold">Journey-grounded exercises</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Prompts set inside the Chirp and Drift journeys. Pick a moment, imagine you're the engineer
          Maya or Arjun just handed the problem to, and design the next thing. Each exercise lays out
          what a strong answer covers, probing questions, and a one-line hint.
        </p>
        <p className="mt-3">
          <Link to="/interview" className="text-sm text-muted hover:text-accent">
            ← Classic interview questions
          </Link>
        </p>
      </header>

      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder={`Search ${interviewExercises.length} exercises — press /`}
        totalCount={interviewExercises.length}
        shownCount={filtered.length}
      />

      <div className="mb-6">
        <DifficultyFilter value={difficulty} onChange={setDifficulty} counts={counts} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {filtered.map(({ exercise, parsed, journeyProduct }) => (
          <Link
            key={exercise.slug}
            to={`/interview/journeys/${exercise.slug}`}
            className="group card transition hover:border-accent"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-semibold group-hover:text-accent">{exercise.title}</h2>
              <ArrowRight size={16} className="text-muted group-hover:text-accent" />
            </div>
            <p className="mt-2 text-sm text-muted">{exercise.scenario}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted/80">
              <span className="chip">{exercise.level}</span>
              <DifficultyBadge difficulty={exercise.difficulty} size="sm" />
              <span className="inline-flex items-center gap-1">
                <Clock size={11} />
                {exercise.duration}
              </span>
              {journeyProduct && parsed && (
                <span>
                  From{' '}
                  <Link
                    to={`/journey/${parsed.journeySlug}/${parsed.partSlug}`}
                    className="text-accent hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {journeyProduct} · {parsed.partSlug.replace(/-/g, ' ')}
                  </Link>
                </span>
              )}
            </div>
          </Link>
        ))}
        {filtered.length === 0 && (
          <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted sm:col-span-2">
            No matches.
          </div>
        )}
      </div>
    </div>
  )
}
