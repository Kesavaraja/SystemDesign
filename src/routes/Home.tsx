import {
  AlertTriangle,
  ArrowRight,
  BookMarked,
  BookOpen,
  Calculator,
  GraduationCap,
  Layers,
  MessageCircle,
  Repeat,
  Target,
  Timer,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  estimationDrills,
  interviewQuestions,
  journeys,
  topicsByLevel,
  warStories,
} from '../content'

const levels = [
  {
    key: 'SD' as const,
    title: 'System Design',
    blurb: 'The what and the why. Big-picture choices, CAP, consistency, async vs sync.',
  },
  {
    key: 'HLD' as const,
    title: 'High-Level Design',
    blurb: 'The how. Event-driven architectures, caching, load balancing, DB choice.',
  },
  {
    key: 'LLD' as const,
    title: 'Low-Level Design',
    blurb: 'The concrete. Idempotent consumers, outbox pattern, rate limiters.',
  },
]

export function Home() {
  return (
    <div className="space-y-16">
      <section className="pt-8">
        <p className="mb-3 inline-flex items-center gap-2 text-sm text-accent">
          <GraduationCap size={16} /> Interview prep, done right.
        </p>
        <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
          Climb the design ladder — from <span className="text-accent">first principles</span> all the way
          down to <span className="text-accent">line-of-code</span> tradeoffs.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted">
          An opinionated curriculum that teaches system design, high-level design, and low-level design as one
          connected ladder. Every method shows its real-world pros and cons and links to the next level down —
          so you learn the <em>why</em> and the <em>exact how</em> together.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link to="/curriculum" className="btn-primary">
            Start learning <ArrowRight size={16} />
          </Link>
          <Link to="/book" className="btn">
            <BookOpen size={16} /> Download the Book
          </Link>
          <Link to="/tutor" className="btn">
            <MessageCircle size={16} /> Ask the AI Tutor
          </Link>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted">The three rungs</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {levels.map((l) => {
            const count = topicsByLevel(l.key).length
            return (
              <Link
                key={l.key}
                to="/curriculum"
                className="group card transition hover:border-accent"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="chip text-accent">{l.key}</span>
                  <span className="text-xs text-muted">{count} topics</span>
                </div>
                <div className="flex items-center gap-2 text-lg font-semibold group-hover:text-accent">
                  <Layers size={18} /> {l.title}
                </div>
                <p className="mt-2 text-sm text-muted">{l.blurb}</p>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="card flex flex-wrap items-center justify-between gap-6">
        <div className="max-w-prose">
          <h2 className="text-lg font-semibold">Not sure where to start?</h2>
          <p className="mt-2 text-sm text-muted">
            Take a 20-question diagnostic. It shows your strengths and weak spots across ten skill
            areas, and which lessons to read first. No API key needed.
          </p>
        </div>
        <Link to="/evaluate" className="btn-primary">
          <Target size={16} /> Evaluate yourself
        </Link>
      </section>

      <section>
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted">Train, don't just read</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Practice
            to="/flash"
            icon={<Repeat size={16} />}
            title="Flashcards"
            count={`${topicsByLevel('SD').length + topicsByLevel('HLD').length + topicsByLevel('LLD').length} topics`}
          >
            Active recall on every pros/cons list. Leitner spacing moves wins out further.
          </Practice>
          <Practice
            to="/estimate"
            icon={<Calculator size={16} />}
            title="Estimation drills"
            count={`${estimationDrills.length} drills`}
          >
            Napkin math at L5/L6 scale. Your AI tutor grades the work, not just the number.
          </Practice>
          <Practice
            to="/mock"
            icon={<Timer size={16} />}
            title="Mock interviews"
            count={`${interviewQuestions.length} problems`}
          >
            45-minute timed sessions with an AI interviewer who pushes on vague answers.
          </Practice>
          <Practice
            to="/stories"
            icon={<AlertTriangle size={16} />}
            title="War stories"
            count={`${warStories.length} outages`}
          >
            Real production disasters, each linked to the pattern that would have prevented it.
          </Practice>
        </div>
      </section>

      {journeys.length > 0 && (
        <section>
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted">
            Learn in context
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {journeys.map((j) => (
              <Link
                key={j.slug}
                to={`/journey/${j.slug}`}
                className="group card transition hover:border-accent"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-accent">
                    <BookMarked size={16} /> Journey
                  </span>
                  <span className="text-xs text-muted">{j.duration}</span>
                </div>
                <h3 className="text-lg font-semibold group-hover:underline">{j.title}</h3>
                <p className="mt-2 text-sm text-muted">{j.subtitle}</p>
                <div className="mt-3 text-xs text-muted">
                  Threads through{' '}
                  <strong className="text-text">{j.topicsUsed?.length ?? 0}</strong> topics ·{' '}
                  {j.finalScale}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-6 sm:grid-cols-3">
        <Highlight title="Pros & cons, in the open">
          Every pattern gets honest tradeoffs with a real-world example — no "it depends" hand-waving.
        </Highlight>
        <Highlight title="Next-level links">
          HLD decisions carry explicit pointers to the LLD mechanics that realize them.
        </Highlight>
        <Highlight title="The takeaway book">
          One click builds the full curriculum into a polished PDF book. Learn, master, leave with it.
        </Highlight>
      </section>
    </div>
  )
}

function Highlight({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card">
      <h3 className="mb-2 font-semibold">{title}</h3>
      <p className="text-sm text-muted">{children}</p>
    </div>
  )
}

function Practice({
  to,
  icon,
  title,
  count,
  children,
}: {
  to: string
  icon: React.ReactNode
  title: string
  count: string
  children: React.ReactNode
}) {
  return (
    <Link to={to} className="group card transition hover:border-accent">
      <div className="mb-2 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-accent">{icon}</span>
        <span className="text-xs text-muted">{count}</span>
      </div>
      <h3 className="font-semibold group-hover:text-accent">{title}</h3>
      <p className="mt-2 text-sm text-muted">{children}</p>
    </Link>
  )
}
