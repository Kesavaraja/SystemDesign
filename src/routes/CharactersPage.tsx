import { Link } from 'react-router-dom'

interface Character {
  name: string
  role: string
  firstAppears?: string // link path
}

interface Cast {
  journeySlug: string
  journeyName: string
  journeyLink: string
  characters: Character[]
}

const CAST: Cast[] = [
  {
    journeySlug: 'chirp',
    journeyName: 'Chirp',
    journeyLink: '/journey/chirp',
    characters: [
      {
        name: 'Maya Chen',
        role: 'Co-founder and engineer. Builds first, learns by burning. Keeps a Post-it that reads "If this fails, what fails with it?"',
        firstAppears: '/journey/chirp/weekend-mvp',
      },
      {
        name: 'Priya Shah',
        role: 'Co-founder and CTO. Pragmatic, operational mind, flat Slack voice under pressure. Joins Chirp at month 6.',
        firstAppears: '/journey/chirp/fan-out',
      },
      {
        name: 'Darius',
        role: 'Hired after the 1:47 AM outage from a post-mortem writing exercise.',
        firstAppears: '/journey/chirp/circuit-breakers',
      },
      {
        name: 'Sana Okafor',
        role: 'First SRE. Shows up when Chirp lands its first enterprise contract.',
        firstAppears: '/journey/chirp/multi-tenancy',
      },
      {
        name: 'Jordan Reyes',
        role: 'Data engineer. Walks through the multi-region incident with a notebook.',
        firstAppears: '/journey/chirp/multi-region',
      },
    ],
  },
  {
    journeySlug: 'drift',
    journeyName: 'Drift',
    journeyLink: '/journey/drift',
    characters: [
      {
        name: 'Arjun Mehta',
        role: 'Founding engineer. Four years of Kafka consumers behind him. Maps problems as diagrams in his head.',
        firstAppears: '/journey/drift/weekend-mvp',
      },
      {
        name: 'Meera Iyer',
        role: 'Co-founder, operations and product. Rides with drivers for research. CEO by Year 2.',
        firstAppears: '/journey/drift/weekend-mvp',
      },
      {
        name: 'Suresh Yadav',
        role: 'Bandra rickshaw driver. User #1\'s driver. The human face of the platform, across all four years.',
        firstAppears: '/journey/drift/weekend-mvp',
      },
      {
        name: 'Rhea',
        role: 'Backend engineer. Joins in Year 2. Senior by the Dubai launch.',
        firstAppears: '/journey/drift/saga-and-idempotency',
      },
      {
        name: 'Vikram',
        role: 'Matching engineer. Owns the dispatcher. Catches the first cross-region pager.',
        firstAppears: '/journey/drift/slos-and-observability',
      },
      {
        name: 'Devika',
        role: 'ETA contractor, later fraud lead.',
        firstAppears: '/journey/drift/circuit-breaker',
      },
      {
        name: 'Ravi',
        role: 'SRE lead. Thinks in SLOs. Color-codes services with electrical tape on his MacBook.',
        firstAppears: '/journey/drift/slos-and-observability',
      },
    ],
  },
  {
    journeySlug: 'ledger',
    journeyName: 'Ledger',
    journeyLink: '/journey/ledger',
    characters: [
      {
        name: 'Aditi Rao',
        role: 'Founding engineer. Previously a fintech backend dev. Learns by shipping and watching rupees disappear.',
        firstAppears: '/journey/ledger/weekend-mvp',
      },
      {
        name: 'Felix Chen',
        role: 'Co-founder and compliance officer. Ex-accountant. Thinks in double-entry.',
        firstAppears: '/journey/ledger/weekend-mvp',
      },
      {
        name: 'Ravi Desai',
        role: 'SRE lead. Carries a paper notebook and a Lamy Safari to every incident.',
        firstAppears: '/journey/ledger/event-sourcing',
      },
      {
        name: 'Mrs. Banerjee',
        role: "Saree-shop owner in Pune. The reason Ledger exists — she lost ₹8,400 to another provider and spent eleven days getting it back.",
        firstAppears: '/journey/ledger/weekend-mvp',
      },
    ],
  },
]

export function CharactersPage() {
  return (
    <article className="mx-auto max-w-2xl">
      <header className="mb-10">
        <p className="mb-3 text-xs uppercase tracking-widest text-muted/70">Journeys · Cast</p>
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Who's who</h1>
        <p className="mt-4 text-base text-muted">
          The journeys are fictional. The characters recur across parts, so the architecture
          decisions have faces.
        </p>
      </header>

      <div className="space-y-10">
        {CAST.map((c) => (
          <section key={c.journeySlug}>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted">
              <Link to={c.journeyLink} className="hover:text-accent">
                {c.journeyName}
              </Link>
            </h2>
            <ul className="space-y-4">
              {c.characters.map((p) => (
                <li key={p.name} className="text-sm">
                  <div className="font-medium text-text">
                    {p.firstAppears ? (
                      <Link to={p.firstAppears} className="hover:text-accent">
                        {p.name}
                      </Link>
                    ) : (
                      p.name
                    )}
                  </div>
                  <p className="mt-1 leading-relaxed text-muted">{p.role}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  )
}
