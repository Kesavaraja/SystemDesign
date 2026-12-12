import { ArrowRight, Timer } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { interviewQuestions } from '../content'
import { SearchBar, matchesQuery } from '../components/SearchBar'

export function MockIndex() {
  const [query, setQuery] = useState('')
  const filtered = interviewQuestions.filter((q) =>
    matchesQuery([q.title, q.summary, q.prompt], query),
  )

  return (
    <div>
      <header className="mb-6">
        <p className="mb-2 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-accent">
          <Timer size={14} /> Timed · Interviewer persona
        </p>
        <h1 className="text-3xl font-bold">Mock interviews</h1>
        <p className="mt-2 max-w-2xl text-muted">
          AI plays a senior interviewer. Timed. Pushes on vagueness. Scores you at the end against the rubric
          — with the L5/L6 bar on capacity numbers and failure handling.
        </p>
      </header>

      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder={`Search ${interviewQuestions.length} mock scenarios — press /`}
        totalCount={interviewQuestions.length}
        shownCount={filtered.length}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {filtered.map((q) => (
          <Link
            key={q.slug}
            to={`/mock/${q.slug}`}
            className="group card transition hover:border-accent"
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <h2 className="font-semibold group-hover:text-accent">{q.title}</h2>
              <ArrowRight size={16} className="text-muted group-hover:text-accent" />
            </div>
            {q.summary && <p className="text-sm text-muted">{q.summary}</p>}
            <p className="mt-3 text-xs text-muted">45-minute mock · rubric-scored</p>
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
