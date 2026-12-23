import type { Difficulty } from '../types'
import type { AreaId } from './areas.ts'
import { CACHING } from './bank/caching.ts'
import { CONSISTENCY } from './bank/consistency.ts'
import { DATA } from './bank/data.ts'
import { DECOMPOSITION } from './bank/decomposition.ts'
import { ESTIMATION } from './bank/estimation.ts'
import { LLD } from './bank/lld.ts'
import { MESSAGING } from './bank/messaging.ts'
import { OPERATIONS } from './bank/operations.ts'
import { RELIABILITY } from './bank/reliability.ts'
import { TRAFFIC } from './bank/traffic.ts'
import { seededRandom, shuffle, type Random } from './random.ts'

interface QuestionMeta {
  /** Stable: saved answers refer to it. Never reuse an id for a different question. */
  id: string
  area: AreaId
  /** Lesson to read when this is missed. */
  topic: string
  /** Estimation drill in content/estimation that practises the same sum. */
  drill?: string
  difficulty: Difficulty
  /** The skill, as an "-ing" phrase. Listed under strengths or gaps in the report. */
  tests: string
}

interface QuestionText {
  prompt: string
  explain: string
}

export interface ChoiceQuestion extends QuestionMeta, QuestionText {
  /**
   * `multi` is "select all that apply". In `flaw`, the options are the steps of
   * a design, shown in the order written, and the answer is the step that is wrong.
   */
  kind: 'single' | 'multi' | 'flaw'
  /** For `single` and `multi`, correct options come first; the UI shuffles them. */
  options: string[]
  answer: number[]
  /** Two designs to compare, shown above the options. */
  designs?: { title: string; points: string[] }[]
}

export interface OrderQuestion extends QuestionMeta, QuestionText {
  kind: 'order'
  /** Written in the correct order; the UI shuffles them. */
  options: string[]
}

export interface NumericQuestion extends QuestionMeta, QuestionText {
  kind: 'numeric'
  unit: string
  /** Inclusive range that earns full marks. */
  accept: [number, number]
  /** The numbers change every session, so it can be asked again sooner. */
  varies?: boolean
}

export interface GeneratedQuestion extends QuestionMeta {
  kind: 'generated'
  make: (random: Random) => QuestionText & Pick<NumericQuestion, 'unit' | 'accept'>
}

/** A question as asked. */
export type Question = ChoiceQuestion | OrderQuestion | NumericQuestion
/** A question as written in the bank. */
export type BankQuestion = Question | GeneratedQuestion

export const QUESTIONS: BankQuestion[] = [
  ...DECOMPOSITION,
  ...ESTIMATION,
  ...DATA,
  ...CONSISTENCY,
  ...CACHING,
  ...MESSAGING,
  ...RELIABILITY,
  ...TRAFFIC,
  ...OPERATIONS,
  ...LLD,
]

const questionById = new Map(QUESTIONS.map((q) => [q.id, q]))

/** The order to show the options in. Ordering questions never start out solved. */
export function optionOrder(q: Question, sessionId: string): number[] {
  if (q.kind === 'numeric') return []
  const written = q.options.map((_, i) => i)
  if (q.kind === 'flaw') return written
  const order = shuffle(written, seededRandom(sessionId + q.id))
  return q.kind === 'order' && order.every((v, i) => v === i) ? order.reverse() : order
}

/** The question as asked in one session, with that session's numbers filled in. */
export function questionIn(sessionId: string, id: string): Question | undefined {
  const q = questionById.get(id)
  if (q?.kind !== 'generated') return q
  const { make, ...meta } = q
  return { ...meta, ...make(seededRandom(sessionId + id)), kind: 'numeric', varies: true }
}
