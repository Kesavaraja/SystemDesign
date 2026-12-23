// Builds a day-by-day study plan from the current profile. Pure, like engine.ts.
// Days are local calendar days written as YYYY-MM-DD, so they compare as strings.

import { AREAS, AREA_IDS, type AreaId } from './areas.ts'
import {
  focusAreas,
  lessonStatuses,
  suggestExercise,
  type AreaResult,
  type EvaluationData,
  type Exercise,
} from './engine.ts'

export type PlanTask = { id: string; day: string; doneAt?: number } & (
  | { kind: 'lesson'; topic: string; area: AreaId }
  | { kind: 'practice'; area: AreaId }
  | { kind: 'design'; slug: string }
  | { kind: 'diagnostic' }
)

export interface Plan {
  /** The day of the interview. Nothing is planned on it. */
  interview: string
  minutesPerDay: number
  /** First day of the original plan. Updating keeps it, so the weekly rhythm holds. */
  start: string
  /** When this version was made. */
  createdAt: number
  tasks: PlanTask[]
}

/** Further ahead than this, the scores will have changed too much to plan for. */
export const MAX_DAYS = 42
export const TASK_MINUTES: Record<PlanTask['kind'], number> = {
  lesson: 20,
  practice: 20,
  diagnostic: 20,
  design: 60,
}

export function dayOf(at: number): string {
  const d = new Date(at)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function utc(day: string): number {
  return Date.parse(`${day}T00:00:00Z`)
}

export function addDays(day: string, n: number): string {
  return new Date(utc(day) + n * 86_400_000).toISOString().slice(0, 10)
}

export function daysBetween(from: string, to: string): number {
  return Math.round((utc(to) - utc(from)) / 86_400_000)
}

export function isTaskDone(task: PlanTask, plan: Plan, data: EvaluationData): boolean {
  return taskDoneAt(task, plan, data) !== undefined
}

function taskDoneAt(task: PlanTask, plan: Plan, data: EvaluationData): number | undefined {
  if (task.doneAt) return task.doneAt
  if (task.kind === 'design') {
    return data.designs.find((d) => d.slug === task.slug && d.at >= plan.createdAt)?.at
  }
  return data.sessions.find(
    (s) =>
      s.finishedAt &&
      (s.planTask === task.id ||
        // Any diagnostic counts, wherever it was started from.
        (task.kind === 'diagnostic' && s.mode === 'diagnostic' && dayOf(s.finishedAt) >= task.day)),
  )?.finishedAt
}

/**
 * Lessons in the order to study them. Weak areas get more turns, but turns are
 * shared out so that one area does not fill the first two weeks.
 */
function lessonQueue(profile: AreaResult[], skip: Set<string>): { topic: string; area: AreaId }[] {
  const status = lessonStatuses(profile.flatMap((r) => r.evidence))
  const areas = AREAS.map(({ id, topics }) => {
    const open = topics.filter((t) => status.get(t) !== 'known' && !skip.has(t))
    return {
      area: id,
      // An untested area could be anything, so treat it as average.
      need: 100 - (profile.find((r) => r.area === id)?.score ?? 50) + 1,
      lessons: [
        ...open.filter((t) => status.get(t) === 'missed'),
        ...open.filter((t) => !status.has(t)),
      ],
      taken: 0,
    }
  })
  const out: { topic: string; area: AreaId }[] = []
  for (;;) {
    const next = areas
      .filter((a) => a.taken < a.lessons.length)
      .sort((a, b) => b.need / (b.taken + 1) - a.need / (a.taken + 1))[0]
    if (!next) return out
    out.push({ topic: next.lessons[next.taken]!, area: next.area })
    next.taken++
  }
}

export function buildPlan({
  interview,
  minutesPerDay,
  now,
  profile,
  data,
  exercises,
  newId,
}: {
  interview: string
  minutesPerDay: number
  now: number
  profile: AreaResult[]
  data: EvaluationData
  exercises: Exercise[]
  newId: () => string
}): Plan {
  const today = dayOf(now)
  const old = data.plan
  // Finished work stays on the record. Lessons ticked by hand are not set again.
  const done = old
    ? old.tasks.flatMap((t) => {
        const doneAt = taskDoneAt(t, old, data)
        return doneAt === undefined ? [] : [{ ...t, doneAt }]
      })
    : []
  const viaSession = new Set(data.sessions.map((s) => s.planTask))
  const ticked = done.flatMap((t) =>
    t.kind === 'lesson' && !viaSession.has(t.id) ? [t.topic] : [],
  )
  const doneToday = done
    .filter((t) => dayOf(t.doneAt) === today)
    .reduce((sum, t) => sum + TASK_MINUTES[t.kind], 0)
  const lessons = lessonQueue(profile, new Set(ticked))
  const weakest = [...profile].sort((a, b) => (a.score ?? 50) - (b.score ?? 50)).map((r) => r.area)
  const weak = focusAreas(profile).map((r) => r.area)
  let designs = data.designs
  let reviews = 0

  const start = old && old.interview > today ? old.start : today
  const offset = daysBetween(start, today)
  const total = daysBetween(start, interview)
  const days = Math.min(Math.max(0, daysBetween(today, interview)), MAX_DAYS)
  const tasks: PlanTask[] = []
  for (let i = 0; i < days; i++) {
    const base = () => ({ id: newId(), day: addDays(today, i) })
    const day = offset + i
    let minutes = minutesPerDay - (i === 0 ? doneToday : 0)
    if (minutes <= 0) continue
    // A full design each week; in a plan shorter than a week, on its last day.
    if (day % 7 === 6 || (total < 7 && total > 2 && day === total - 1)) {
      const pick = suggestExercise(weak.length ? weak : [...AREA_IDS], { ...data, designs }, exercises)
      if (pick) {
        tasks.push({ ...base(), kind: 'design', slug: pick.slug })
        designs = [...designs, { id: '', slug: pick.slug, sections: [], marks: [], at: now }]
        continue
      }
    }
    if (day % 14 === 12) {
      tasks.push({ ...base(), kind: 'diagnostic' })
      minutes -= TASK_MINUTES.diagnostic
    }
    for (; minutes >= TASK_MINUTES.lesson; minutes -= TASK_MINUTES.lesson) {
      const lesson = lessons.shift()
      tasks.push(
        lesson
          ? { ...base(), kind: 'lesson', ...lesson }
          : { ...base(), kind: 'practice', area: weakest[reviews++ % weakest.length]! },
      )
    }
  }
  return {
    interview,
    minutesPerDay,
    start,
    createdAt: now,
    tasks: [...done, ...tasks],
  }
}
