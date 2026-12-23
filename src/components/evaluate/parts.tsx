import {
  ArrowLeft,
  BookOpen,
  Calculator,
  Check,
  CircleDashed,
  CircleHelp,
  Dices,
  Minus,
  RotateCcw,
  TriangleAlert,
  TrendingUp,
  X,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { getEstimation, getTopic } from '../../content'
import type { AreaResult, LessonStatus, Outcome, Status, StudyRef } from '../../evaluate/engine.ts'
import { useSaveFailed } from '../../evaluate/store.ts'

const STATUS: Record<Status, { label: string; icon: ReactNode; tone: string }> = {
  strong: { label: 'Strong', icon: <Check size={14} />, tone: 'text-good' },
  developing: { label: 'Developing', icon: <TrendingUp size={14} />, tone: 'text-accent' },
  gap: { label: 'Weak', icon: <TriangleAlert size={14} />, tone: 'text-bad' },
  unmeasured: { label: 'Not tested', icon: <CircleDashed size={14} />, tone: 'text-muted' },
}

export function StatusLabel({ status }: { status: Status }) {
  const s = STATUS[status]
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm">
      <span className={s.tone} aria-hidden>
        {s.icon}
      </span>
      {s.label}
    </span>
  )
}

const OUTCOME: Record<Outcome, { label: string; icon: ReactNode; tone: string }> = {
  right: { label: 'Correct', icon: <Check size={14} />, tone: 'text-good' },
  lucky: { label: 'Correct, but a guess', icon: <Dices size={14} />, tone: 'text-accent' },
  partial: { label: 'Partly right', icon: <Minus size={14} />, tone: 'text-accent' },
  gap: { label: 'Missed', icon: <X size={14} />, tone: 'text-bad' },
  misconception: { label: 'Wrong, but you were sure', icon: <CircleHelp size={14} />, tone: 'text-bad' },
}

export function OutcomeLabel({ outcome }: { outcome: Outcome }) {
  const o = OUTCOME[outcome]
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium">
      <span className={o.tone} aria-hidden>
        {o.icon}
      </span>
      {o.label}
    </span>
  )
}

export function LessonStatusLabel({ status }: { status: LessonStatus | undefined }) {
  if (!status) return <span className="shrink-0 text-sm text-muted">Not tested</span>
  const known = status === 'known'
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-sm">
      <span className={known ? 'text-good' : 'text-bad'} aria-hidden>
        {known ? <Check size={14} /> : <RotateCcw size={14} />}
      </span>
      {known ? 'Answered well' : 'Needs review'}
    </span>
  )
}

export function ScoreBar({ result }: { result: AreaResult }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-border/50" aria-hidden>
      {result.score !== null && (
        <div
          className="h-full rounded-full bg-accent"
          // A zero still needs a visible mark, or it looks like "not tested".
          style={{ width: `${Math.max(result.score, 2)}%` }}
        />
      )}
    </div>
  )
}

export function StudyLink({ item }: { item: StudyRef }) {
  const title =
    item.kind === 'drill' ? getEstimation(item.slug)?.title : getTopic(item.slug)?.title
  if (!title) return null
  return (
    <Link
      to={item.kind === 'drill' ? `/estimate/${item.slug}` : `/topic/${item.slug}`}
      className="inline-flex items-start gap-2 text-sm hover:underline"
    >
      <span className="mt-0.5 shrink-0" aria-hidden>
        {item.kind === 'drill' ? <Calculator size={14} /> : <BookOpen size={14} />}
      </span>
      {item.kind === 'drill' ? `Drill: ${title}` : title}
    </Link>
  )
}

export function BackToReport() {
  return (
    <Link to="/evaluate" className="text-sm text-muted hover:text-text">
      <ArrowLeft size={14} className="inline" /> Your evaluation
    </Link>
  )
}

export function SaveWarning() {
  if (!useSaveFailed()) return null
  return (
    <p role="alert" className="mb-6 rounded-lg border border-bad px-4 py-3 text-sm">
      Your browser would not save the last change, so it will be lost when you close this tab. Free
      up site storage or leave private browsing, then try again.
    </p>
  )
}
