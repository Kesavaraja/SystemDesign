import { AlertCircle, AlertTriangle, ArrowRight, Calendar, Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { warStories } from '../content'
import { SearchBar, matchesQuery } from '../components/SearchBar'
import { EmptyState } from '../components/EmptyState'

export function WarStoriesIndex() {
  const [query, setQuery] = useState('')

  const filtered = warStories.filter((s) =>
    matchesQuery(
      [s.title, s.company, s.summary, s.impact, (s.tags ?? []).join(' ')],
      query,
    ),
  )

  return (
    <div>
      <header className="mb-6">
        <p className="mb-2 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-bad">
          <AlertTriangle size={14} /> Negative examples
        </p>
        <h1 className="text-3xl font-bold">War stories</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Real production outages, each linked to the HLD or LLD topic that would have prevented it. Lessons
          internalized through other companies' mistakes are the ones that stick.
        </p>
      </header>

      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder={`Search ${warStories.length} outages — company, year, or cause — press /`}
        totalCount={warStories.length}
        shownCount={filtered.length}
      />

      <div className="space-y-4">
        {filtered.map((s) => (
          <Link
            key={s.slug}
            to={`/story/${s.slug}`}
            className="group block card transition hover:border-bad"
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 className="font-semibold group-hover:text-bad">{s.title}</h2>
              <ArrowRight size={16} className="text-muted group-hover:text-bad" />
            </div>
            <div className="mb-2 flex items-center gap-3 text-xs text-muted">
              <span className="inline-flex items-center gap-1">
                <Calendar size={12} /> {s.date}
              </span>
              <span>·</span>
              <span>{s.company}</span>
            </div>
            <p className="text-sm text-muted">{s.summary}</p>
            {s.impact && (
              <p className="mt-2 text-xs text-bad">
                <strong>Impact:</strong> {s.impact}
              </p>
            )}
          </Link>
        ))}
        {filtered.length === 0 && warStories.length > 0 && (
          <EmptyState
            icon={<Search size={28} />}
            title="No matches"
            hint={`Nothing in ${warStories.length} outages matches that query. Try a company name, a year, or a cause like "misconfiguration".`}
          />
        )}
        {warStories.length === 0 && (
          <EmptyState
            icon={<AlertCircle size={28} />}
            title="No war stories yet"
            hint="Every pattern eventually meets a real production incident. Those get written up here."
          />
        )}
      </div>
    </div>
  )
}
