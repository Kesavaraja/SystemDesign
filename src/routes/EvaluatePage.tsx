import { ArrowRight, CalendarDays, PenLine, Repeat, Target, TrendingUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { EvidenceList } from '../components/evaluate/EvidenceList'
import { PlanTasks } from '../components/evaluate/PlanTasks'
import { SaveWarning, ScoreBar, StatusLabel, StudyLink } from '../components/evaluate/parts'
import { AREAS, getArea } from '../evaluate/areas.ts'
import {
  buildProfile,
  changeSinceLast,
  focusAreas,
  nextDue,
  overallScore,
  studyFor,
  suggestExercise,
  type AreaResult,
  type EvaluationData,
  type Evidence,
  type Outcome,
} from '../evaluate/engine.ts'
import { dayOf, daysBetween, isTaskDone } from '../evaluate/plan.ts'
import { exercises, startDiagnostic, startPractice, useEvaluation } from '../evaluate/store.ts'
import { formatDay } from '../lib/date'
import { useRouteMeta } from '../lib/meta'

const LIST_LIMIT = 5
const GAP_ORDER: Outcome[] = ['misconception', 'gap', 'partial', 'lucky']

export function EvaluatePage() {
  useRouteMeta({
    title: 'Evaluate',
    description: 'Find your strengths and weak spots in system design, and what to study next.',
  })
  const data = useEvaluation()
  const navigate = useNavigate()
  const profile = useMemo(() => buildProfile(data, exercises), [data])
  const change = useMemo(() => changeSinceLast(data, exercises), [data])
  const overall = overallScore(profile)
  const unfinished = data.sessions.findLast((s) => !s.finishedAt)
  const diagnose = () => navigate(`/evaluate/session/${startDiagnostic()}`)

  if (overall === null) {
    return <Intro onStart={diagnose} resumeId={unfinished?.id} />
  }

  const evidence = profile.flatMap((r) => r.evidence)
  const strengths = evidence
    .filter((e) => e.outcome === 'right')
    .sort((a, b) => b.gain - a.gain || b.at - a.at)
  const gaps = evidence
    .filter((e) => e.outcome !== 'right')
    .sort(
      (a, b) =>
        GAP_ORDER.indexOf(a.outcome) - GAP_ORDER.indexOf(b.outcome) || b.cost - a.cost || b.at - a.at,
    )
  const focus = focusAreas(profile)
  const measured = profile.filter((r) => r.score !== null)
  const untested = profile.length - measured.length
  const suggestion = suggestExercise(
    (focus.length ? focus : measured).map((r) => r.area),
    data,
    exercises,
  )
  const count = (status: AreaResult['status']) => profile.filter((r) => r.status === status).length

  return (
    <div className="space-y-14">
      <div>
        <SaveWarning />
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold">Your evaluation</h1>
            <p className="mt-4 flex items-baseline gap-3">
              <span className="text-5xl font-semibold">{overall}%</span>
              <span className="text-muted">
                average across {measured.length} of {profile.length} areas
              </span>
            </p>
            <p className="mt-2 text-sm text-muted">
              {count('strong')} strong, {count('developing')} developing, {count('gap')} weak
              {untested > 0 && `, ${untested} not tested`}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {unfinished && (
              <Link to={`/evaluate/session/${unfinished.id}`} className="btn-primary hover:no-underline">
                Resume {unfinished.mode} <ArrowRight size={16} />
              </Link>
            )}
            <button type="button" className={unfinished ? 'btn' : 'btn-primary'} onClick={diagnose}>
              {untested > 0 ? 'Take the full diagnostic' : 'Take a new diagnostic'}
            </button>
            <Link to="/evaluate/history" className="btn hover:no-underline">
              <TrendingUp size={16} /> Progress and history
            </Link>
          </div>
        </div>
      </div>

      <PlanCard data={data} />

      <section>
        <h2 className="mb-4 text-xl font-semibold">Work on these first</h2>
        {focus.length ? (
          <div className="grid gap-5 md:grid-cols-3">
            {focus.map((r) => (
              <FocusCard key={r.area} result={r} />
            ))}
          </div>
        ) : (
          <p className="max-w-prose text-muted">
            Every area you have tested is strong. Take a new diagnostic for questions you have not
            seen, or try a full design below.
          </p>
        )}
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold">Strengths</h2>
          <Findings
            items={strengths}
            empty="Nothing yet. Confident, correct answers appear here."
            showStudy={false}
          />
        </div>
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold">Weak spots</h2>
          <Findings items={gaps} empty="No misses so far." showStudy />
          {gaps.some((g) => g.source === 'question' && g.outcome !== 'lucky') && (
            <Link to="/flash?source=mistake" className="btn mt-6 hover:no-underline">
              <Repeat size={16} /> Review mistakes as flashcards
            </Link>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">All skill areas</h2>
        <p className="mb-4 mt-1 text-sm text-muted">
          Strong is 75% or more, weak is under 50%. “Early read” means fewer than four results, so
          the score can still move a lot.
        </p>
        <ul className="divide-y divide-border/60 rounded-xl border border-border bg-surface">
          {profile.map((r) => (
            <AreaRow key={r.area} result={r} change={change[r.area]} />
          ))}
        </ul>
      </section>

      {suggestion && (
        <section className="card flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-prose">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <PenLine size={18} className="text-accent" /> Try a full design: {suggestion.title}
            </h2>
            <p className="mt-2 text-sm text-muted">
              Write your answer, then mark it against the rubric.{' '}
              {focus.length > 0 && 'This one uses the most skills from your weakest areas.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to={`/evaluate/design/${suggestion.slug}`} className="btn-primary hover:no-underline">
              Start this design
            </Link>
            <Link to="/evaluate/design" className="btn hover:no-underline">
              See all designs
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}

function PlanCard({ data }: { data: EvaluationData }) {
  const [today] = useState(() => dayOf(Date.now()))
  const { plan } = data
  const active = plan && plan.interview >= today ? plan : undefined
  const waiting = active?.tasks.filter((t) => t.day <= today && !isTaskDone(t, active, data)) ?? []
  const daysLeft = active ? daysBetween(today, active.interview) : 0

  return (
    <section className="card">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="max-w-prose">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <CalendarDays size={18} className="text-accent" />{' '}
            {active ? 'To do today' : 'Preparing for an interview?'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {active
              ? daysLeft === 0
                ? 'Your interview is today'
                : `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} until your interview`
              : 'Get a daily plan of lessons, questions and designs, weakest areas first.'}
          </p>
        </div>
        <Link to="/evaluate/plan" className="btn hover:no-underline">
          {active ? 'See the whole plan' : 'Make a study plan'}
        </Link>
      </div>
      {active && (
        <div className="mt-5">
          {waiting.length ? (
            <PlanTasks tasks={waiting.slice(0, 3)} plan={active} data={data} actions />
          ) : (
            <p className="text-sm">All done for today.</p>
          )}
          {waiting.length > 3 && (
            <p className="mt-4 text-sm text-muted">and {waiting.length - 3} more in your plan</p>
          )}
        </div>
      )}
    </section>
  )
}

function Intro({ onStart, resumeId }: { onStart: () => void; resumeId?: string }) {
  return (
    <div className="mx-auto max-w-3xl py-8">
      <SaveWarning />
      <h1 className="text-4xl font-bold leading-tight">Find your weak spots, then fix them</h1>
      <p className="mt-5 max-w-prose text-lg text-muted">
        Answer 20 questions across ten areas of system design. You get a report of what you are good
        at, what you are missing, and which lessons to read first.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button type="button" className="btn-primary" onClick={onStart}>
          <Target size={16} /> Start the diagnostic
        </button>
        {resumeId && (
          <Link to={`/evaluate/session/${resumeId}`} className="btn hover:no-underline">
            Resume the last one
          </Link>
        )}
        <Link to="/evaluate/design" className="btn hover:no-underline">
          <PenLine size={16} /> Try a full design instead
        </Link>
      </div>
      <p className="mt-4 text-sm text-muted">
        Scoring happens in your browser, with no API key. You can stop and resume at any point.{' '}
        <Link to="/evaluate/history">Restore a backup</Link>
      </p>

      <h2 className="mb-4 mt-14 text-lg font-semibold">What it covers</h2>
      <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {AREAS.map((a) => (
          <div key={a.id}>
            <dt className="font-medium">{a.title}</dt>
            <dd className="mt-1 text-sm text-muted">{a.blurb}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function FocusCard({ result }: { result: AreaResult }) {
  const navigate = useNavigate()
  const { answers } = useEvaluation()
  const area = getArea(result.area)
  const [now] = useState(() => Date.now())
  const due = nextDue({ areas: [result.area] }, answers) ?? 0

  return (
    <div className="card flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold">
          <Link to={`/evaluate/area/${result.area}`} className="text-text">
            {area.title}
          </Link>
        </h3>
        <span className="font-semibold">{result.score}%</span>
      </div>
      <p className="mt-1 text-sm text-muted">
        {result.early ? 'Early read' : `From ${result.evidence.length} results`}
      </p>
      <p className="mb-2 mt-5 text-sm font-medium">Study</p>
      <ul className="space-y-2">
        {studyFor(result).map((item) => (
          <li key={item.kind + item.slug}>
            <StudyLink item={item} />
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-6">
        {due <= now ? (
          <button
            type="button"
            className="btn"
            onClick={() => {
              const id = startPractice([result.area])
              if (id) navigate(`/evaluate/session/${id}`)
            }}
          >
            Practise this area
          </button>
        ) : (
          <p className="text-sm text-muted">Next question returns on {formatDay(due)}</p>
        )}
      </div>
    </div>
  )
}

function Findings({
  items,
  empty,
  showStudy,
}: {
  items: Evidence[]
  empty: string
  showStudy: boolean
}) {
  if (!items.length) return <p className="text-sm text-muted">{empty}</p>
  const rest = items.slice(LIST_LIMIT)
  return (
    <>
      <EvidenceList items={items.slice(0, LIST_LIMIT)} showStudy={showStudy} />
      {rest.length > 0 && (
        <details className="mt-4">
          <summary className="cursor-pointer text-sm text-accent">Show {rest.length} more</summary>
          <div className="mt-4">
            <EvidenceList items={rest} showStudy={showStudy} />
          </div>
        </details>
      )}
    </>
  )
}

function AreaRow({ result, change }: { result: AreaResult; change?: number }) {
  const area = getArea(result.area)
  return (
    <li>
      <Link
        to={`/evaluate/area/${result.area}`}
        className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 px-5 py-4 text-text hover:bg-accentSoft/20 hover:no-underline md:grid-cols-[15rem_1fr_9rem_8rem]"
      >
        <span className="font-medium">{area.title}</span>
        <span className="order-last col-span-2 md:order-none md:col-span-1">
          <ScoreBar result={result} />
        </span>
        <span className="text-right md:text-left">
          {result.score === null ? (
            <span className="text-muted">No score</span>
          ) : (
            <>
              <span className="font-semibold">{result.score}%</span>
              {change !== undefined && (
                <span className="ml-2 text-sm text-muted">
                  {change > 0 ? `up ${change}` : `down ${-change}`}
                </span>
              )}
            </>
          )}
        </span>
        <span className="col-span-2 flex items-center gap-3 md:col-span-1 md:block">
          <StatusLabel status={result.status} />
          {result.early && result.score !== null && (
            <span className="block text-xs text-muted">Early read</span>
          )}
        </span>
      </Link>
    </li>
  )
}
