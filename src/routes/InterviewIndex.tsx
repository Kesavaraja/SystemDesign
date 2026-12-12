import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { interviewQuestions } from '../content'
import { SearchBar, matchesQuery } from '../components/SearchBar'

export function InterviewIndex() {
  const [query, setQuery] = useState('')

  const filtered = interviewQuestions.filter((q) =>
    matchesQuery([q.title, q.summary, q.prompt], query),
  )

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-3xl font-bold">Interview question bank</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Classic system-design interview problems. Each one lays out the prompt, the structure of a strong
          answer, and a rubric your AI tutor uses to critique yours.
        </p>
        <p className="mt-3">
          <Link to="/interview/journeys" className="text-sm text-accent hover:underline">
            Journey-grounded exercises →
          </Link>
        </p>
      </header>

      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder={`Search ${interviewQuestions.length} interview problems — press /`}
        totalCount={interviewQuestions.length}
        shownCount={filtered.length}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {filtered.map((q) => (
          <Link key={q.slug} to={`/interview/${q.slug}`} className="group card transition hover:border-accent">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-semibold group-hover:text-accent">{q.title}</h2>
              <ArrowRight size={16} className="text-muted group-hover:text-accent" />
            </div>
            {q.summary && <p className="mt-2 text-sm text-muted">{q.summary}</p>}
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
