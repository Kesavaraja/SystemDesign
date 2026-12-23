import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AREAS } from './areas.ts'
import { addNode, connect, describeDiagram, EMPTY_DIAGRAM, moveNode, removeNode } from './diagram.ts'
import { buildProfile, type Answer, type EvaluationData, type Exercise } from './engine.ts'
import { addDays, buildPlan, daysBetween, isTaskDone, MAX_DAYS, TASK_MINUTES } from './plan.ts'
import { proofOptions, sentences } from './sentences.ts'

const NOW = new Date(2026, 2, 27, 15).getTime() // The clocks change two days later in Europe.
const TODAY = '2026-03-27'
const DAY = 86_400_000
const exercises: Exercise[] = Array.from({ length: 8 }, (_, i) => ({
  slug: `design-${i}`,
  title: `Design ${i}`,
  rubric: ['a'],
  rubricSkills: ['caching'],
}))
const empty: EvaluationData = { sessions: [], answers: [], designs: [] }
const wrong = (questionId: string): Answer => ({
  sessionId: 's',
  questionId,
  choice: [1],
  sure: true,
  at: 1,
})

function plan(interview: string, data = empty, minutesPerDay = 40, now = NOW) {
  let n = 0
  return buildPlan({
    interview,
    minutesPerDay,
    now,
    profile: buildProfile(data, exercises),
    data,
    exercises,
    newId: () => `${now}-${n++}`,
  })
}

test('days are counted on the calendar, including across a clock change', () => {
  assert.equal(addDays('2026-03-28', 2), '2026-03-30')
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(daysBetween('2026-03-27', '2026-04-03'), 7)
})

test('a plan starts today, stops before the interview, and fits the time given', () => {
  const p = plan(addDays(TODAY, 21))
  const days = [...new Set(p.tasks.map((t) => t.day))]
  assert.equal(days[0], TODAY)
  assert.equal(days.length, 21)
  assert.equal(days.at(-1), addDays(TODAY, 20))
  for (const day of days) {
    const tasks = p.tasks.filter((t) => t.day === day)
    const minutes = tasks.reduce((sum, t) => sum + TASK_MINUTES[t.kind], 0)
    if (tasks[0]!.kind === 'design') assert.equal(tasks.length, 1)
    else assert.equal(minutes, 40, day)
  }
  const designs = p.tasks.flatMap((t) => (t.kind === 'design' ? [t.slug] : []))
  assert.equal(designs.length, 3)
  assert.equal(new Set(designs).size, 3)
  assert.equal(p.tasks.filter((t) => t.kind === 'diagnostic').length, 1)
})

test('no lesson is planned twice, and once they run out the plan switches to practice', () => {
  const p = plan(addDays(TODAY, 90), empty, 60)
  assert.equal(p.tasks.at(-1)!.day, addDays(TODAY, MAX_DAYS - 1))
  const lessons = p.tasks.flatMap((t) => (t.kind === 'lesson' ? [t.topic] : []))
  assert.equal(new Set(lessons).size, lessons.length)
  assert.equal(lessons.length, AREAS.flatMap((a) => a.topics).length)
  assert.ok(p.tasks.some((t) => t.kind === 'practice'))
})

test('missed lessons in the weakest area come first', () => {
  const data = { ...empty, answers: [wrong('cac-1'), wrong('cac-3')] }
  const first = plan(addDays(TODAY, 14), data).tasks[0]!
  assert.ok(first.kind === 'lesson' && first.area === 'caching')
  const missed = buildProfile(data, []).flatMap((r) => r.evidence.map((e) => e.topic))
  assert.ok(missed.includes(first.topic))
})

test('a very short plan still works', () => {
  assert.equal(plan(addDays(TODAY, 1)).tasks.length, 2)
  assert.equal(plan(TODAY).tasks.length, 0)
  assert.equal(plan(addDays(TODAY, -3)).tasks.length, 0)
  assert.equal(plan(addDays(TODAY, 4)).tasks.at(-1)!.kind, 'design')
})

test('tasks are finished by their session, by a design, or by hand', () => {
  const p = plan(addDays(TODAY, 21))
  const lesson = p.tasks[0]!
  const design = p.tasks.find((t) => t.kind === 'design')!
  const session = { id: 's', mode: 'lesson' as const, areas: [], questionIds: [], startedAt: NOW }
  const withSession = (finishedAt?: number) => ({
    ...empty,
    sessions: [{ ...session, planTask: lesson.id, finishedAt }],
  })
  assert.equal(isTaskDone(lesson, p, empty), false)
  assert.equal(isTaskDone(lesson, p, withSession()), false)
  assert.equal(isTaskDone(lesson, p, withSession(NOW)), true)
  assert.equal(isTaskDone({ ...lesson, doneAt: 1 }, p, empty), true)
  const attempt = (at: number) => ({
    ...empty,
    designs: [{ id: 'd', slug: design.slug, sections: [], marks: [], at }],
  })
  assert.equal(isTaskDone(design, p, attempt(NOW - 1)), false)
  assert.equal(isTaskDone(design, p, attempt(NOW + 1)), true)
})

test('updating a plan keeps finished work, the weekly rhythm, and the daily limit', () => {
  const interview = addDays(TODAY, 21)
  const p = plan(interview)
  const [first, ...rest] = p.tasks
  const old = { ...p, tasks: [{ ...first!, doneAt: NOW }, ...rest] }

  const sameDay = plan(interview, { ...empty, plan: old }, 40, NOW + 1)
  assert.deepEqual(sameDay.tasks[0], old.tasks[0])
  assert.equal(sameDay.tasks.filter((t) => t.day === TODAY).length, 2)
  const again = sameDay.tasks.slice(1).some(
    (t) => t.kind === 'lesson' && first!.kind === 'lesson' && t.topic === first!.topic,
  )
  assert.equal(again, false, 'a lesson ticked by hand was planned again')

  const later = plan(interview, { ...empty, plan: old }, 40, NOW + 5 * DAY)
  const designDays = (x: typeof p) => x.tasks.flatMap((t) => (t.kind === 'design' ? [t.day] : []))
  assert.deepEqual(designDays(later), designDays(p))
})

test('work finished on an earlier day does not use up today’s time', () => {
  const old = plan(addDays(TODAY, 21))
  const first = old.tasks[0]!
  assert.equal(first.kind, 'lesson')
  const data: EvaluationData = {
    ...empty,
    plan: old,
    sessions: [
      {
        id: 's',
        mode: 'lesson',
        areas: ['caching'],
        planTask: first.id,
        questionIds: [],
        startedAt: NOW,
        finishedAt: NOW,
      },
    ],
  }
  const next = plan(old.interview, data, 40, NOW + 2 * DAY)
  assert.equal(next.tasks[0]!.doneAt, NOW)
  assert.equal(next.tasks.filter((t) => t.day === addDays(TODAY, 2)).length, 2)
})

test('notes split into sentences that can be used as proof', () => {
  assert.deepEqual(sentences('- Cache reads. Use a 2.5 s TTL!\n\n2) Shard by user\n---'), [
    'Cache reads.',
    'Use a 2.5 s TTL!',
    'Shard by user',
  ])
  assert.deepEqual(proofOptions(['A', 'B'], ['One. One.', ''], undefined), [
    { title: 'A', lines: ['One.'] },
  ])
})

test('a diagram can be built, described and cleaned up', () => {
  let d = addNode(addNode(addNode(EMPTY_DIAGRAM, 'client', 'a'), 'service', 'b'), 'cache', 'c')
  d = connect(connect(connect(d, 'a', 'b', 'e1'), 'a', 'b', 'e2'), 'b', 'b', 'e3')
  assert.equal(d.edges.length, 1)
  assert.deepEqual(describeDiagram(d), ['Client → Service', 'Cache'])
  const moved = moveNode(d, 'a', -50, 99_999).nodes[0]!
  assert.ok(moved.x === 0 && moved.y <= 520)
  assert.deepEqual(removeNode(d, 'b').edges, [])
  let full = EMPTY_DIAGRAM
  for (let i = 0; i < 25; i++) full = addNode(full, 'service', `n${i}`)
  assert.equal(new Set(full.nodes.map((n) => `${n.x},${n.y}`)).size, 25)
})
