import { useSyncExternalStore } from 'react'
import { z } from 'zod'
import { interviewQuestions } from '../content'
import { AREA_IDS, resolveSkill, type AreaId } from './areas.ts'
import { NODE_KINDS } from './diagram.ts'
import {
  buildProfile,
  diagnosticDeck,
  practiceDeck,
  PRACTICE_SIZE,
  type Answer,
  type DesignAttempt,
  type EvaluationData,
  type Exercise,
  type Session,
} from './engine.ts'
import { opinionSchema } from './opinion.ts'
import { buildPlan, type PlanTask } from './plan.ts'

const KEY = 'designladder:evaluation:v1'
const DRAFT_PREFIX = 'designladder:evaluation-draft:'

const markSchema = z.enum(['covered', 'partly', 'missed'])

const diagramSchema = z.object({
  nodes: z.array(
    z.object({
      id: z.string(),
      kind: z.enum(NODE_KINDS.map((k) => k.kind)),
      label: z.string(),
      x: z.number(),
      y: z.number(),
    }),
  ),
  edges: z.array(
    z.object({ id: z.string(), from: z.string(), to: z.string(), label: z.string() }),
  ),
})

const taskBase = { id: z.string(), day: z.iso.date(), doneAt: z.number().optional() }
const planSchema = z.object({
  interview: z.iso.date(),
  minutesPerDay: z.number(),
  start: z.iso.date(),
  createdAt: z.number(),
  tasks: z.array(
    z.discriminatedUnion('kind', [
      z.object({
        ...taskBase,
        kind: z.literal('lesson'),
        topic: z.string(),
        area: z.enum(AREA_IDS),
      }),
      z.object({ ...taskBase, kind: z.literal('practice'), area: z.enum(AREA_IDS) }),
      z.object({ ...taskBase, kind: z.literal('design'), slug: z.string() }),
      z.object({ ...taskBase, kind: z.literal('diagnostic') }),
    ]),
  ),
})

// Fields added after the first release are optional, so older data and backups still load.
const dataSchema = z.object({
  sessions: z.array(
    z.object({
      id: z.string(),
      mode: z.enum(['diagnostic', 'practice', 'lesson']),
      areas: z.array(z.enum(AREA_IDS)),
      topic: z.string().optional(),
      planTask: z.string().optional(),
      questionIds: z.array(z.string()),
      startedAt: z.number(),
      finishedAt: z.number().optional(),
    }),
  ),
  answers: z.array(
    z.object({
      sessionId: z.string(),
      questionId: z.string(),
      choice: z.array(z.number()).optional(),
      value: z.number().optional(),
      sure: z.boolean(),
      at: z.number(),
    }),
  ),
  designs: z.array(
    z.object({
      id: z.string(),
      slug: z.string(),
      sections: z.array(z.string()),
      marks: z.array(markSchema),
      proof: z.array(z.string().nullable()).optional(),
      diagram: diagramSchema.optional(),
      minutes: z.number().optional(),
      at: z.number(),
    }),
  ),
  plan: planSchema.optional(),
})

const EMPTY: EvaluationData = { sessions: [], answers: [], designs: [] }

function parse(raw: string): EvaluationData | undefined {
  try {
    const result = dataSchema.safeParse(JSON.parse(raw))
    return result.success ? result.data : undefined
  } catch {
    return undefined
  }
}

function load(): EvaluationData {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return EMPTY
    const data = parse(raw)
    if (data) return data
    // Keep what we cannot read, so the next save does not destroy it.
    localStorage.setItem(`${KEY}:unreadable`, raw)
  } catch {
    /* storage unavailable */
  }
  return EMPTY
}

let current = load()
let saveFailed = false
const listeners = new Set<() => void>()

function notify() {
  for (const l of listeners) l()
}

function commit(next: EvaluationData) {
  current = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
    saveFailed = false
  } catch {
    saveFailed = true
  }
  notify()
}

window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  current = load()
  notify()
})

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useEvaluation(): EvaluationData {
  return useSyncExternalStore(subscribe, () => current)
}

export function useSaveFailed(): boolean {
  return useSyncExternalStore(subscribe, () => saveFailed)
}

export const exercises: Exercise[] = interviewQuestions

function startSession(details: Omit<Session, 'id' | 'startedAt'>): string {
  const session: Session = { ...details, id: crypto.randomUUID(), startedAt: Date.now() }
  // Sessions opened and left without a single answer are not worth keeping.
  const answered = new Set(current.answers.map((a) => a.sessionId))
  const kept = current.sessions.filter((s) => s.finishedAt || answered.has(s.id))
  commit({ ...current, sessions: [...kept, session] })
  return session.id
}

export function startDiagnostic(planTask?: string): string {
  const questionIds = diagnosticDeck(current.answers, Math.random)
  return startSession({ mode: 'diagnostic', areas: [], questionIds, planTask })
}

/** Returns undefined when no question in these areas is due. */
export function startPractice(areas: AreaId[], planTask?: string): string | undefined {
  const questionIds = practiceDeck({ areas }, current.answers, Date.now(), Math.random)
  return questionIds.length
    ? startSession({ mode: 'practice', areas, questionIds, planTask })
    : undefined
}

/**
 * The questions about one lesson that are due. For a plan task, topped up from
 * the rest of the area. Returns undefined when there is nothing to ask.
 */
export function startLesson(topic: string, planTask?: string): string | undefined {
  const deck = (scope: Parameters<typeof practiceDeck>[0]) =>
    practiceDeck(scope, current.answers, Date.now(), Math.random)
  const area = resolveSkill(topic)?.area
  if (!area) return undefined
  const own = deck({ topic })
  const extra = planTask ? deck({ areas: [area] }).filter((id) => !own.includes(id)) : []
  const questionIds = [...own, ...extra].slice(0, PRACTICE_SIZE)
  return questionIds.length
    ? startSession({ mode: 'lesson', areas: [area], topic, questionIds, planTask })
    : undefined
}

/** Makes a plan from today, or updates the existing one to match the latest scores. */
export function savePlan(interview: string, minutesPerDay: number) {
  const plan = buildPlan({
    interview,
    minutesPerDay,
    now: Date.now(),
    profile: buildProfile(current, exercises),
    data: current,
    exercises,
    newId: () => crypto.randomUUID(),
  })
  commit({ ...current, plan })
}

export function setTaskDone(task: PlanTask, done: boolean) {
  if (!current.plan) return
  const tasks = current.plan.tasks.map((t) =>
    t.id === task.id ? { ...t, doneAt: done ? Date.now() : undefined } : t,
  )
  commit({ ...current, plan: { ...current.plan, tasks } })
}

export function deletePlan() {
  commit({ ...current, plan: undefined })
}

export function saveAnswer(answer: Omit<Answer, 'at'>) {
  const session = current.sessions.find((s) => s.id === answer.sessionId)
  if (!session || session.finishedAt) return
  const isThis = (a: Answer) =>
    a.sessionId === answer.sessionId && a.questionId === answer.questionId
  if (current.answers.some(isThis)) return
  const now = Date.now()
  const answers = [...current.answers, { ...answer, at: now }]
  const done = new Set(answers.filter((a) => a.sessionId === session.id).map((a) => a.questionId))
  const finished = session.questionIds.every((id) => done.has(id))
  commit({
    ...current,
    answers,
    sessions: finished
      ? current.sessions.map((s) => (s.id === session.id ? { ...s, finishedAt: now } : s))
      : current.sessions,
  })
}

export function saveDesign(details: Omit<DesignAttempt, 'id' | 'at'>) {
  const attempt: DesignAttempt = { ...details, id: crypto.randomUUID(), at: Date.now() }
  commit({ ...current, designs: [...current.designs, attempt] })
}

export function clearEvaluation() {
  commit(EMPTY)
}

export function exportEvaluation(): string {
  return JSON.stringify(current, null, 2)
}

/** Replaces all results. Returns false, changing nothing, if the file is not a backup. */
export function importEvaluation(raw: string): boolean {
  const data = parse(raw)
  if (!data) return false
  commit(data)
  return true
}

// ─── Design drafts ───────────────────────────────────────────────────────────

const draftSchema = z.object({
  phase: z.enum(['write', 'mark']),
  sections: z.array(z.string()),
  marks: z.array(markSchema.nullable()),
  proof: z.array(z.string().nullable()).optional(),
  diagram: diagramSchema.optional(),
  /** The interview clock: time already used, and when it was last started. */
  clock: z.object({ spent: z.number(), startedAt: z.number().optional() }).optional(),
  opinion: opinionSchema.optional(),
})

export type DesignDraft = z.infer<typeof draftSchema>

export function loadDraft(slug: string): DesignDraft | undefined {
  try {
    const raw = localStorage.getItem(DRAFT_PREFIX + slug)
    if (!raw) return undefined
    const result = draftSchema.safeParse(JSON.parse(raw))
    return result.success ? result.data : undefined
  } catch {
    return undefined
  }
}

export function saveDraft(slug: string, draft: DesignDraft): boolean {
  try {
    localStorage.setItem(DRAFT_PREFIX + slug, JSON.stringify(draft))
    return true
  } catch {
    return false
  }
}

export function clearDraft(slug: string) {
  try {
    localStorage.removeItem(DRAFT_PREFIX + slug)
  } catch {
    /* ignore */
  }
}
