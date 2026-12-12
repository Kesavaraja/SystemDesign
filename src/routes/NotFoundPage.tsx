import { Link } from 'react-router-dom'

const LINKS = [
  { label: 'Start here', to: '/start' },
  { label: 'Journeys', to: '/journeys' },
  { label: 'Curriculum', to: '/curriculum' },
]

export function NotFoundPage() {
  return (
    <article className="mx-auto max-w-xl py-16">
      <p className="mb-3 text-xs uppercase tracking-widest text-muted/70">404</p>
      <h1 className="text-2xl font-bold leading-tight sm:text-3xl">
        This page took a different turn.
      </h1>
      <p className="mt-4 text-base text-muted">
        The ladder doesn't go here. A few places that do:
      </p>
      <ul className="mt-6 space-y-2 text-sm">
        {LINKS.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="text-accent hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </article>
  )
}
