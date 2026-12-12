import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const PATHS = [
  {
    heading: "I'm prepping for L5/L6",
    body: 'Work through the curriculum. System design, high-level design, low-level design, in order.',
    to: '/curriculum',
  },
  {
    heading: 'I want to read something good',
    body: 'Two long-form journeys. Fictional companies, real patterns. Readable in a sitting.',
    to: '/journeys',
  },
  {
    heading: 'I want to drill estimation',
    body: 'Fermi problems. Quick rounds, visible ranges, no grading.',
    to: '/estimate',
  },
]

export function StartHerePage() {
  return (
    <article className="mx-auto max-w-2xl">
      <header className="mb-12">
        <p className="mb-3 text-xs uppercase tracking-widest text-muted/70">Start here</p>
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
          A reader for engineers prepping system design interviews.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          Half curriculum, half story. The curriculum covers the patterns. The journeys show
          two fictional teams meeting those patterns the hard way, one at a time.
        </p>
        <p className="mt-3 text-sm text-muted/80">
          No accounts, no tracking, no backend. Nothing you read here leaves the browser.
        </p>
      </header>

      <ul className="space-y-3">
        {PATHS.map((p) => (
          <li key={p.to}>
            <Link
              to={p.to}
              className="group flex items-start justify-between gap-4 rounded-lg border border-border/40 px-5 py-4 transition hover:border-accent"
            >
              <div className="min-w-0">
                <div className="font-medium text-text group-hover:text-accent">{p.heading}</div>
                <p className="mt-1 text-sm text-muted">{p.body}</p>
              </div>
              <ArrowRight
                size={16}
                className="mt-1 shrink-0 text-muted/70 transition group-hover:text-accent"
              />
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-10 text-xs text-muted/70">
        Not sure? The 1:47 AM Chirp outage —{' '}
        <Link to="/journey/chirp/circuit-breakers" className="text-accent hover:underline">
          Part 6 of Chirp
        </Link>{' '}
        — is the most story-shaped of all of them. Start there.
      </p>
    </article>
  )
}
