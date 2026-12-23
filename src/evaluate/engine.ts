// Scoring and question selection. Pure functions: no React, no storage, and the
// clock and randomness are passed in, so `npm test` can cover all of it.

import type { Difficulty } from '../types'
import { AREAS, AREA_IDS, getArea, resolveSkill, type AreaId } from './areas.ts'
import type { Diagram } from './diagram.ts'
import type { Plan } from './plan.ts'
import { questionIn, QUESTIONS, type BankQuestion, type Question } from './questions.ts'
import { shuffle, type Random } from './random.ts'

export interface Answer {
  sessionId: string
  questionId: string
  /**
   * Indexes into the question's `options`; empty means "I don't know". For an
   * ordering question, all the indexes in the order the learner chose.
   */
  choice?: number[]
  value?: number
  /** False when the learner said they were guessing. */
  sure: boolean
  at: number
}

export interface Session {
  id: string
  mode: 'diagnostic' | 'practice' | 'lesson'
  /** Areas being practised; empty for a diagnostic. */
  areas: AreaId[]
  /** The lesson a `lesson` session checks. */
  topic?: string
  /** The study plan task this session completes. */
  planTask?: string
  questionIds: string[]
  startedAt: number
  finishedAt?: number
}

export type Mark = 'covered' | 'partly' | 'missed'

export interface DesignAttempt {
  id: string
  slug: string
  sections: string[]
  marks: Mark[]
  /** For each rubric item, the words from the answer that earned the mark. */
  proof?: (string | null)[]
  diagram?: Diagram
  /** Minutes on the interview clock, if it was used. */
  minutes?: number
  at: number
}

export interface EvaluationData {
  sessions: Session[]
  answers: Answer[]
  designs: DesignAttempt[]
  plan?: Plan
}

/** The parts of an interview question the engine needs. */
export interface Exercise {
  slug: string
  title: string
  rubric?: string[]
  rubricSkills?: string[]
}

export type Outcome = 'right' | 'lucky' | 'partial' | 'gap' | 'misconception'

/** One thing the learner showed they can or cannot do. */
export interface Evidence {
  key: string
  source: 'question' | 'design'
  area: AreaId
  outcome: Outcome
  /** Credit from 0 to 1. */
  score: number
  gain: number
  cost: number
  /** What was tested, phrased for the report. */
  label: string
  topic?: string
  drill?: string
  at: number
}

export type Status = 'strong' | 'developing' | 'gap' | 'unmeasured'

export interface AreaResult {
  area: AreaId
  score: number | null
  status: Status
  /** Too few answers to trust the score yet. */
  early: boolean
  evidence: Evidence[]
}

export const STRONG_AT = 75
export const GAP_BELOW = 50
/** Below this many pieces of evidence, a score is shown as an early read. */
export const ENOUGH_EVIDENCE = 4
export const PRACTICE_SIZE = 5
const DIAGNOSTIC_PER_AREA = 2
const GUESS_CREDIT = 0.6
const DAY = 24 * 60 * 60 * 1000

// Getting a hard question right says a lot; so does getting an easy one wrong.
const WEIGHT: Record<Difficulty, { gain: number; cost: number }> = {
  Beginner: { gain: 1, cost: 2 },
  Intermediate: { gain: 1.5, cost: 1.5 },
  Expert: { gain: 2, cost: 1 },
}
// Self-marked, so it counts a little less than an auto-scored question.
const DESIGN_WEIGHT = { gain: 1, cost: 1 }

const MARK_SCORE: Record<Mark, number> = { covered: 1, partly: 0.5, missed: 0 }

export function isBlank(a: Pick<Answer, 'choice' | 'value'>): boolean {
  return a.value === undefined && !a.choice?.length
}

/** Correctness from 0 to 1, before any adjustment for guessing. */
export function correctness(q: Question, a: Pick<Answer, 'choice' | 'value'>): number {
  if (isBlank(a)) return 0
  if (q.kind === 'numeric') {
    if (a.value === undefined) return 0
    const [lo, hi] = q.accept
    if (a.value >= lo && a.value <= hi) return 1
    // Right method, rough arithmetic: within a factor of two of the range.
    return a.value >= lo / 2 && a.value <= hi * 2 ? 0.5 : 0
  }
  if (q.kind === 'order') return orderScore(a.choice ?? [])
  const choice = new Set(a.choice)
  const hits = q.answer.filter((i) => choice.has(i)).length
  const wrong = choice.size - hits
  return Math.max(0, (hits - wrong) / q.answer.length)
}

/** 1 for the right order, 0 for one no better than chance, by pairs in the right order. */
function orderScore(order: number[]): number {
  let good = 0
  let pairs = 0
  for (let i = 0; i < order.length; i++) {
    for (let j = i + 1; j < order.length; j++) {
      pairs++
      if (order[i]! < order[j]!) good++
    }
  }
  return pairs ? Math.max(0, (2 * good) / pairs - 1) : 0
}

export function outcomeOf(q: Question, a: Answer): Outcome {
  const raw = correctness(q, a)
  if (raw === 1) return a.sure ? 'right' : 'lucky'
  if (raw > 0) return 'partial'
  return a.sure && !isBlank(a) ? 'misconception' : 'gap'
}

/** The latest answer to each question, and the latest attempt at each design. */
export function collectEvidence(data: EvaluationData, exercises: Exercise[]): Evidence[] {
  const latest = new Map<string, Answer>()
  for (const a of data.answers) {
    const prev = latest.get(a.questionId)
    if (!prev || a.at >= prev.at) latest.set(a.questionId, a)
  }
  const out: Evidence[] = []
  for (const a of latest.values()) {
    const q = questionIn(a.sessionId, a.questionId)
    if (!q) continue
    const outcome = outcomeOf(q, a)
    out.push({
      key: q.id,
      source: 'question',
      area: q.area,
      outcome,
      score: correctness(q, a) * (outcome === 'lucky' ? GUESS_CREDIT : 1),
      ...WEIGHT[q.difficulty],
      label: q.tests,
      topic: q.topic,
      drill: q.drill,
      at: a.at,
    })
  }

  const latestDesign = new Map<string, DesignAttempt>()
  for (const d of data.designs) {
    const prev = latestDesign.get(d.slug)
    if (!prev || d.at >= prev.at) latestDesign.set(d.slug, d)
  }
  for (const d of latestDesign.values()) {
    const ex = exercises.find((e) => e.slug === d.slug)
    ex?.rubric?.forEach((text, i) => {
      const skill = resolveSkill(ex.rubricSkills?.[i] ?? '')
      const mark = d.marks[i]
      if (!skill || !mark) return
      out.push({
        key: `${d.slug}:${i}`,
        source: 'design',
        area: skill.area,
        outcome: mark === 'covered' ? 'right' : mark === 'partly' ? 'partial' : 'gap',
        score: MARK_SCORE[mark],
        ...DESIGN_WEIGHT,
        label: `${ex.title}: ${text}`,
        topic: skill.topic,
        at: d.at,
      })
    })
  }
  return out
}

function scoreEvidence(evidence: Evidence[]): number | null {
  let earned = 0
  let possible = 0
  for (const e of evidence) {
    earned += e.score * e.gain
    possible += e.score * e.gain + (1 - e.score) * e.cost
  }
  return possible > 0 ? Math.round((earned / possible) * 100) : null
}

export function statusOf(score: number | null): Status {
  if (score === null) return 'unmeasured'
  if (score >= STRONG_AT) return 'strong'
  return score < GAP_BELOW ? 'gap' : 'developing'
}

export function buildProfile(data: EvaluationData, exercises: Exercise[]): AreaResult[] {
  const all = collectEvidence(data, exercises)
  return AREAS.map(({ id }) => {
    const evidence = all.filter((e) => e.area === id).sort((a, b) => b.at - a.at)
    const score = scoreEvidence(evidence)
    return {
      area: id,
      score,
      status: statusOf(score),
      early: evidence.length < ENOUGH_EVIDENCE,
      evidence,
    }
  })
}

/** Average across measured areas, so one heavily practised area cannot hide the rest. */
export function overallScore(profile: AreaResult[]): number | null {
  const scores = profile.flatMap((r) => (r.score === null ? [] : [r.score]))
  return scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null
}

/** Change in each area since just before the most recent session or design attempt. */
export function changeSinceLast(
  data: EvaluationData,
  exercises: Exercise[],
): Partial<Record<AreaId, number>> {
  const lastSession = data.sessions.reduce<Session | undefined>(
    (a, s) => (s.finishedAt && (!a || s.finishedAt > a.finishedAt!) ? s : a),
    undefined,
  )
  const lastDesign = data.designs.reduce<DesignAttempt | undefined>(
    (a, d) => (!a || d.at > a.at ? d : a),
    undefined,
  )
  const designIsLatest = lastDesign && lastDesign.at > (lastSession?.finishedAt ?? 0)
  const before: EvaluationData = {
    sessions: data.sessions,
    answers: designIsLatest
      ? data.answers
      : data.answers.filter((a) => a.sessionId !== lastSession?.id),
    designs: designIsLatest ? data.designs.filter((d) => d.id !== lastDesign.id) : data.designs,
  }
  const now = buildProfile(data, exercises)
  const then = buildProfile(before, exercises)
  const out: Partial<Record<AreaId, number>> = {}
  now.forEach((r, i) => {
    const prev = then[i]!.score
    if (r.score !== null && prev !== null && r.score !== prev) out[r.area] = r.score - prev
  })
  return out
}

/** Weakest first. Areas already strong are left out. */
export function focusAreas(profile: AreaResult[], limit = 3): AreaResult[] {
  return profile
    .filter((r) => r.score !== null && r.score < STRONG_AT)
    .sort((a, b) => a.score! - b.score!)
    .slice(0, limit)
}

export interface StudyRef {
  kind: 'topic' | 'drill'
  slug: string
}

/** What to study: whatever was missed most recently, else the area's first lessons. */
export function studyFor(result: AreaResult, limit = 3): StudyRef[] {
  const refs = result.evidence
    .filter((e) => e.outcome !== 'right')
    .sort((a, b) => a.score - b.score || b.at - a.at)
    .flatMap((e): StudyRef[] => [
      ...(e.drill ? [{ kind: 'drill' as const, slug: e.drill }] : []),
      ...(e.topic ? [{ kind: 'topic' as const, slug: e.topic }] : []),
    ])
  const seen = new Set<string>()
  const unique = refs.filter((r) => {
    const key = `${r.kind}:${r.slug}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  if (unique.length) return unique.slice(0, limit)
  return getArea(result.area)
    .topics.slice(0, limit)
    .map((slug) => ({ kind: 'topic', slug }))
}

/** The design exercise that exercises the most weak-area skills, untried ones first. */
export function suggestExercise(
  weak: AreaId[],
  data: EvaluationData,
  exercises: Exercise[],
): Exercise | undefined {
  const tried = new Set(data.designs.map((d) => d.slug))
  const fit = (e: Exercise) =>
    (e.rubricSkills ?? []).filter((s) => {
      const area = resolveSkill(s)?.area
      return area !== undefined && weak.includes(area)
    }).length
  return exercises
    .filter((e) => fit(e) > 0)
    .sort((a, b) => Number(tried.has(a.slug)) - Number(tried.has(b.slug)) || fit(b) - fit(a))[0]
}

// ─── Choosing questions ──────────────────────────────────────────────────────

function lastAnswers(answers: Answer[]): Map<string, Answer> {
  const out = new Map<string, Answer>()
  for (const a of answers) {
    const prev = out.get(a.questionId)
    if (!prev || a.at >= prev.at) out.set(a.questionId, a)
  }
  return out
}

/** Two questions per area: unseen ones first, then those answered longest ago. */
export function diagnosticDeck(answers: Answer[], random: Random): string[] {
  const last = lastAnswers(answers)
  const rounds: string[][] = Array.from({ length: DIAGNOSTIC_PER_AREA }, () => [])
  for (const area of AREA_IDS) {
    const pool = shuffle(
      QUESTIONS.filter((q) => q.area === area),
      random,
    ).sort((a, b) => (last.get(a.id)?.at ?? 0) - (last.get(b.id)?.at ?? 0))
    const first = pool[0]!
    const unseen = pool.slice(1).filter((q) => !last.has(q.id))
    const rest = unseen.length ? unseen : pool.slice(1)
    // Different difficulties tell us more than two of the same.
    const second = rest.find((q) => q.difficulty !== first.difficulty) ?? rest[0]!
    rounds[0]!.push(first.id)
    rounds[1]!.push(second.id)
  }
  return rounds.flatMap((r) => shuffle(r, random))
}

/**
 * When a question is worth asking again. Straight away would only test whether
 * the explanation is still in short-term memory, unless the numbers change.
 */
export function dueAt(q: Question, a: Answer): number {
  const outcome = outcomeOf(q, a)
  const varies = q.kind === 'numeric' && q.varies
  const [right, lucky, missed] = varies ? [7, 1, 0] : [14, 3, 1]
  const days = outcome === 'right' ? right : outcome === 'lucky' ? lucky : missed
  return a.at + days * DAY
}

/** Which questions to draw from: some skill areas, or one lesson. */
export type Scope = { areas: AreaId[] } | { topic: string }

function inScope(scope: Scope): BankQuestion[] {
  return QUESTIONS.filter((q) =>
    'topic' in scope ? q.topic === scope.topic : scope.areas.includes(q.area),
  )
}

/**
 * Questions ready to practise now: missed ones that are due, then unseen ones
 * (lessons never tested first), then reviews.
 */
export function practiceDeck(
  scope: Scope,
  answers: Answer[],
  now: number,
  random: Random,
  size = PRACTICE_SIZE,
): string[] {
  const last = lastAnswers(answers)
  const tested = new Set(QUESTIONS.filter((q) => last.has(q.id)).map((q) => q.topic))
  return shuffle(inScope(scope), random)
    .flatMap(({ id, topic }) => {
      const a = last.get(id)
      if (!a) return [{ id, rank: tested.has(topic) ? 2 : 1 }]
      const q = questionIn(a.sessionId, id)!
      if (dueAt(q, a) > now) return []
      return [{ id, rank: correctness(q, a) < 1 ? 0 : 3 }]
    })
    .sort((a, b) => a.rank - b.rank)
    .slice(0, size)
    .map((q) => q.id)
}

/** When the next question in scope becomes due; 0 if one is unseen. */
export function nextDue(scope: Scope, answers: Answer[]): number | undefined {
  const last = lastAnswers(answers)
  const times = inScope(scope).map(({ id }) => {
    const a = last.get(id)
    return a ? dueAt(questionIn(a.sessionId, id)!, a) : 0
  })
  return times.length ? Math.min(...times) : undefined
}

// ─── Lessons and progress ────────────────────────────────────────────────────

export type LessonStatus = 'known' | 'missed'

/** Lessons with any result: known if everything about them was answered right. */
export function lessonStatuses(evidence: Evidence[]): Map<string, LessonStatus> {
  const out = new Map<string, LessonStatus>()
  for (const e of evidence) {
    if (!e.topic) continue
    if (e.outcome !== 'right') out.set(e.topic, 'missed')
    else if (!out.has(e.topic)) out.set(e.topic, 'known')
  }
  return out
}

export interface ProgressPoint {
  at: number
  overall: number
  areas: Partial<Record<AreaId, number>>
}

/** The scores as they stood at the end of each day that had any results. */
export function progressByDay(data: EvaluationData, exercises: Exercise[]): ProgressPoint[] {
  const lastOfDay = new Map<string, number>()
  for (const { at } of [...data.answers, ...data.designs]) {
    const day = new Date(at).toDateString()
    lastOfDay.set(day, Math.max(at, lastOfDay.get(day) ?? 0))
  }
  return [...lastOfDay.values()]
    .sort((a, b) => a - b)
    .flatMap((at) => {
      const profile = buildProfile(
        {
          sessions: [],
          answers: data.answers.filter((a) => a.at <= at),
          designs: data.designs.filter((d) => d.at <= at),
        },
        exercises,
      )
      const overall = overallScore(profile)
      if (overall === null) return []
      const areas: ProgressPoint['areas'] = {}
      for (const r of profile) if (r.score !== null) areas[r.area] = r.score
      return [{ at, overall, areas }]
    })
}

export function designScore(marks: Mark[]): number {
  if (!marks.length) return 0
  return Math.round((marks.reduce((sum, m) => sum + MARK_SCORE[m], 0) / marks.length) * 100)
}
