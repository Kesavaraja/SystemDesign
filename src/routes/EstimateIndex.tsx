import { ArrowRight, Calculator } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { estimationDrills } from '../content'
import { SearchBar, matchesQuery } from '../components/SearchBar'

export function EstimateIndex() {
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const categories = Array.from(
    new Set(estimationDrills.map((d) => d.category).filter(Boolean) as string[]),
  ).sort()

  const filtered = estimationDrills.filter((d) => {
    if (activeCategory && d.category !== activeCategory) return false
    return matchesQuery([d.title, d.prompt, d.category], query)
  })

  return (
    <div>
      <header className="mb-6">
        <p className="mb-2 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-accent">
          <Calculator size={14} /> Napkin math
        </p>
        <h1 className="text-3xl font-bold">Back-of-envelope estimation</h1>
        <p className="mt-2 max-w-2xl text-muted">
          The one skill every system-design interview tests and nobody practices for. Each drill has a target
          range; your AI tutor critiques your math.
        </p>
      </header>

      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder={`Search ${estimationDrills.length} drills — press /`}
        totalCount={estimationDrills.length}
        shownCount={filtered.length}
      />

      {categories.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setActiveCategory(activeCategory === c ? null : c)}
              className={`chip text-xs transition ${
                activeCategory === c ? 'bg-accent text-black' : 'text-muted hover:text-accent'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {filtered.map((d) => (
          <Link
            key={d.slug}
            to={`/estimate/${d.slug}`}
            className="group card transition hover:border-accent"
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <h2 className="font-semibold group-hover:text-accent">{d.title}</h2>
              <ArrowRight size={16} className="text-muted group-hover:text-accent" />
            </div>
            {d.category && <p className="chip mb-2">{d.category}</p>}
            <p className="line-clamp-3 text-sm text-muted">{d.prompt}</p>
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
