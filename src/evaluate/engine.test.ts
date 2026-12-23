import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AREA_IDS } from './areas.ts'
import {
  buildProfile,
  changeSinceLast,
  correctness,
  diagnosticDeck,
  focusAreas,
  nextDue,
  outcomeOf,
  overallScore,
  lessonStatuses,
  practiceDeck,
  progressByDay,
  studyFor,
  suggestExercise,
  type Answer,
  type EvaluationData,
  type Exercise,
} from './engine.ts'
import { QUESTIONS, questionIn, type Question } from './questions.ts'
import { seededRandom } from './random.ts'

const DAY = 86_400_000
const q = (id: string) => questionIn('s1', id)!
const rightAnswer = (x: Question) =>
  x.kind === 'numeric'
    ? { value: x.accept[0] }
    : { choice: x.kind === 'order' ? x.options.map((_, i) => i) : x.answer }
const answer = (id: string, over: Partial<Answer> = {}): Answer => ({
  sessionId: 's1',
  questionId: id,
  sure: true,
  at: 1000,
  ...rightAnswer(q(id)),
  ...over,
})
const data = (over: Partial<EvaluationData> = {}): EvaluationData => ({
  sessions: [],
  answers: [],
  designs: [],
  ...over,
})
const area = (d: EvaluationData, id: string, ex: Exercise[] = []) =>
  buildProfile(d, ex).find((r) => r.area === id)!

test('every question in the bank can be answered perfectly', () => {
  for (const { id } of QUESTIONS) assert.equal(correctness(q(id), rightAnswer(q(id))), 1, id)
})

test('ticking every box on a multi-select earns nothing', () => {
  for (const x of QUESTIONS) {
    if (x.kind !== 'multi') continue
    assert.equal(correctness(x, { choice: x.options.map((_, i) => i) }), 0, x.id)
  }
})

test('multi-select gives part credit, and wrong ticks cancel right ones', () => {
  assert.equal(correctness(q('con-2'), { choice: [0] }), 0.5)
  assert.equal(correctness(q('con-2'), { choice: [0, 2] }), 0)
})

test('ordering gives part credit for pairs in the right order', () => {
  const score = (choice: number[]) => correctness(q('dec-7'), { choice })
  assert.equal(score([0, 1, 2, 3, 4]), 1)
  assert.equal(score([1, 0, 2, 3, 4]), 0.8)
  assert.equal(score([4, 3, 2, 1, 0]), 0)
  assert.equal(score([]), 0)
})

test('generated numbers stay the same within a session and differ between sessions', () => {
  assert.deepEqual(questionIn('a', 'est-7'), questionIn('a', 'est-7'))
  const prompts = new Set(Array.from({ length: 30 }, (_, i) => questionIn(`s${i}`, 'est-7')!.prompt))
  assert.ok(prompts.size > 10, `only ${prompts.size} versions in 30 sessions`)
})

test('an answer to a generated question is scored against the numbers it was asked with', () => {
  const at = (sessionId: string) =>
    area(
      data({ answers: [answer('est-9', { sessionId, value: (questionIn('x', 'est-9') as { accept: number[] }).accept[0] })] }),
      'estimation',
    ).score
  assert.equal(at('x'), 100)
  assert.ok([...'abcdefgh'].some((s) => at(s) === 0))
})

test('numeric answers get half credit within a factor of two', () => {
  assert.equal(correctness(q('est-2'), { value: 300 }), 1)
  assert.equal(correctness(q('est-2'), { value: 200 }), 0.5)
  assert.equal(correctness(q('est-2'), { value: 3000 }), 0)
  assert.equal(correctness(q('est-2'), { value: 0 }), 0)
})

test('confidence separates luck, gaps and misconceptions', () => {
  assert.equal(outcomeOf(q('cac-1'), answer('cac-1')), 'right')
  assert.equal(outcomeOf(q('cac-1'), answer('cac-1', { sure: false })), 'lucky')
  assert.equal(outcomeOf(q('cac-1'), answer('cac-1', { choice: [1] })), 'misconception')
  assert.equal(outcomeOf(q('cac-1'), answer('cac-1', { choice: [1], sure: false })), 'gap')
  assert.equal(outcomeOf(q('cac-1'), answer('cac-1', { choice: [], sure: true })), 'gap')
})

test('missing an easy question costs more than missing a hard one', () => {
  // cac-2 is Intermediate and right in both; the miss is Beginner, then Expert.
  const easyMiss = area(data({ answers: [answer('cac-2'), answer('cac-1', { choice: [1] })] }), 'caching')
  const hardMiss = area(data({ answers: [answer('cac-2'), answer('cac-5', { choice: [1] })] }), 'caching')
  assert.ok(easyMiss.score! < hardMiss.score!)
})

test('a lucky guess scores below a confident right answer', () => {
  const sure = area(data({ answers: [answer('cac-1')] }), 'caching')
  const lucky = area(data({ answers: [answer('cac-1', { sure: false })] }), 'caching')
  assert.equal(sure.score, 100)
  assert.ok(lucky.score! < 75, `lucky guess scored ${lucky.score}`)
})

test('only the latest answer counts, whatever order they are stored in', () => {
  const wrongThenRight = [answer('cac-1', { at: 2000 }), answer('cac-1', { choice: [1], at: 1000 })]
  assert.equal(area(data({ answers: wrongThenRight }), 'caching').score, 100)
})

test('untested areas are unmeasured, not zero, and do not lower the overall score', () => {
  const profile = buildProfile(data({ answers: [answer('cac-1')] }), [])
  assert.equal(profile.find((r) => r.area === 'lld')!.score, null)
  assert.equal(profile.find((r) => r.area === 'lld')!.status, 'unmeasured')
  assert.equal(overallScore(profile), 100)
  assert.equal(overallScore(buildProfile(data(), [])), null)
})

const exercise: Exercise = {
  slug: 'design-x',
  title: 'Design X',
  rubric: ['Sized it', 'Cached it', 'Used a saga'],
  rubricSkills: ['estimation', 'caching-strategies', 'saga-pattern'],
}

test('design marks feed the areas their rubric items are tagged with', () => {
  const d = data({
    designs: [{ id: 'd1', slug: 'design-x', sections: [], marks: ['covered', 'missed', 'partly'], at: 1 }],
  })
  assert.equal(area(d, 'estimation', [exercise]).score, 100)
  assert.equal(area(d, 'caching', [exercise]).score, 0)
  assert.equal(area(d, 'messaging', [exercise]).score, 50)
  assert.deepEqual(studyFor(area(d, 'caching', [exercise])), [
    { kind: 'topic', slug: 'caching-strategies' },
  ])
})

test('focus lists the weakest areas first and leaves out strong ones', () => {
  const d = data({
    answers: [
      answer('cac-1'),
      answer('lld-1', { choice: [1] }),
      answer('rel-1', { choice: [1] }),
      answer('rel-2'),
    ],
  })
  assert.deepEqual(
    focusAreas(buildProfile(d, [])).map((r) => r.area),
    ['lld', 'reliability'],
  )
})

test('change compares with the profile before the latest session', () => {
  const session = (id: string, finishedAt: number) => ({
    id,
    mode: 'practice' as const,
    areas: [],
    questionIds: [],
    startedAt: 0,
    finishedAt,
  })
  const d = data({
    sessions: [session('s1', 10), session('s2', 20)],
    answers: [
      answer('cac-1', { sessionId: 's1', choice: [1], at: 5 }),
      answer('cac-1', { sessionId: 's2', at: 15 }),
      answer('lld-1', { sessionId: 's2', at: 16 }),
    ],
  })
  assert.deepEqual(changeSinceLast(d, []), { caching: 100 })
})

test('the suggested exercise covers weak areas and prefers untried ones', () => {
  const other: Exercise = { slug: 'design-y', title: 'Y', rubric: ['a'], rubricSkills: ['caching'] }
  const both = [exercise, other]
  assert.equal(suggestExercise(['caching', 'estimation'], data(), both)?.slug, 'design-x')
  const tried = data({ designs: [{ id: '1', slug: 'design-x', sections: [], marks: [], at: 1 }] })
  assert.equal(suggestExercise(['caching', 'estimation'], tried, both)?.slug, 'design-y')
  assert.equal(suggestExercise(['lld'], data(), both), undefined)
})

test('a diagnostic asks two different questions in every area', () => {
  for (let i = 0; i < 50; i++) {
    const deck = diagnosticDeck([], seededRandom(`seed${i}`))
    assert.equal(new Set(deck).size, AREA_IDS.length * 2)
    for (const id of AREA_IDS) assert.equal(deck.filter((x) => q(x).area === id).length, 2)
  }
})

test('repeat diagnostics use every question before repeating one', () => {
  const answers: Answer[] = []
  // The smallest area sets how many rounds can go by without a repeat.
  const smallest = Math.min(
    ...AREA_IDS.map((id) => QUESTIONS.filter((x) => x.area === id).length),
  )
  for (let round = 1; round <= Math.floor(smallest / 2); round++) {
    for (const id of diagnosticDeck(answers, seededRandom(`r${round}`))) {
      assert.ok(!answers.some((a) => a.questionId === id), `${id} repeated in round ${round}`)
      answers.push(answer(id, { at: round }))
    }
  }
  assert.ok(answers.length >= 120)
})

test('practice skips what was just answered and brings misses back first', () => {
  const now = 100 * DAY
  const answers = [answer('cac-1', { choice: [1], at: now }), answer('cac-2', { at: now })]
  const caching = { areas: ['caching' as const] }
  const today = practiceDeck(caching, answers, now, seededRandom('a'), 100)
  assert.equal(today.length, QUESTIONS.filter((x) => x.area === 'caching').length - 2)
  assert.ok(!today.includes('cac-1') && !today.includes('cac-2'))
  const tomorrow = practiceDeck(caching, answers, now + DAY, seededRandom('a'), 100)
  assert.equal(tomorrow[0], 'cac-1')
  assert.ok(!tomorrow.includes('cac-2'))
})

test('when everything is answered, nothing is due until the first miss comes back', () => {
  const caching = { areas: ['caching' as const] }
  const answers = QUESTIONS.filter((x) => x.area === 'caching').map((x) =>
    answer(x.id, x.id === 'cac-3' ? { choice: [1], at: 0 } : { at: 0 }),
  )
  assert.deepEqual(practiceDeck(caching, answers, 1, seededRandom('a')), [])
  assert.equal(nextDue(caching, answers), DAY)
})

test('a missed question with changing numbers can be tried again at once', () => {
  const answers = [answer('est-7', { value: 0, at: 5 }), answer('est-1', { value: 0, at: 5 })]
  const deck = practiceDeck({ areas: ['estimation'] }, answers, 5, seededRandom('a'), 100)
  assert.equal(deck[0], 'est-7')
  assert.ok(!deck.includes('est-1'))
})

test('a lesson check only asks about that lesson, and practice reaches new lessons first', () => {
  const topic = 'cdn-architecture'
  const deck = practiceDeck({ topic }, [], 0, seededRandom('a'))
  assert.ok(deck.length >= 2 && deck.every((id) => q(id).topic === topic))
  const next = practiceDeck({ areas: ['caching'] }, [answer(deck[0]!)], 1, seededRandom('a'), 3)
  assert.ok(next.every((id) => q(id).topic !== topic))
})

test('a lesson is known only when nothing about it was missed', () => {
  const statuses = (answers: Answer[]) =>
    lessonStatuses(buildProfile(data({ answers }), []).flatMap((r) => r.evidence))
  const [a, b] = QUESTIONS.filter((x) => x.topic === 'cdn-architecture')
  assert.equal(statuses([answer(a!.id)]).get('cdn-architecture'), 'known')
  assert.equal(
    statuses([answer(a!.id), answer(b!.id, { choice: [], at: 9 })]).get('cdn-architecture'),
    'missed',
  )
  assert.equal(statuses([]).size, 0)
})

test('progress has one point per day, scored with what was known then', () => {
  const noon = new Date(2026, 0, 5, 12).getTime()
  const answers = [
    answer('cac-1', { choice: [1], at: noon }),
    answer('cac-2', { choice: [], at: noon + 1 }),
    answer('cac-1', { at: noon + 2 * DAY }),
    answer('cac-2', { at: noon + 2 * DAY + 1 }),
  ]
  assert.deepEqual(
    progressByDay(data({ answers }), []).map((p) => p.areas.caching),
    [0, 100],
  )
})

test('the right answer does not stand out by its length', () => {
  // A character or two is not visible on screen.
  const VISIBLE = 3
  const single = QUESTIONS.flatMap((x) => (x.kind === 'single' ? [x.options.map((o) => o.length)] : []))
  const longest = single.filter(([a, ...rest]) => a! >= Math.max(...rest) + VISIBLE)
  const shortest = single.filter(([a, ...rest]) => a! <= Math.min(...rest) - VISIBLE)
  assert.ok(longest.length / single.length <= 0.2, 'correct option is too often the longest')
  assert.ok(shortest.length / single.length <= 0.2, 'correct option is too often the shortest')
})
