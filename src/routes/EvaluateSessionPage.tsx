import { ArrowRight } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  BackToReport,
  OutcomeLabel,
  SaveWarning,
  StudyLink,
} from '../components/evaluate/parts'
import { OrderInput } from '../components/evaluate/OrderInput'
import { DifficultyBadge } from '../components/DifficultyBadge'
import { getTopic } from '../content'
import { getArea } from '../evaluate/areas.ts'
import { isBlank, outcomeOf, type Answer, type Session } from '../evaluate/engine.ts'
import { optionOrder, questionIn, type Question } from '../evaluate/questions.ts'
import { saveAnswer, startPractice, useEvaluation } from '../evaluate/store.ts'

export function EvaluateSessionPage() {
  const { id } = useParams<{ id: string }>()
  const data = useEvaluation()
  const session = data.sessions.find((s) => s.id === id)

  if (!session) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-muted">This session is not saved in this browser.</p>
        <BackToReport />
      </div>
    )
  }
  const answers = data.answers.filter((a) => a.sessionId === session.id)
  // Keyed so that starting another session never inherits this one's state.
  return <SessionView key={session.id} session={session} answers={answers} />
}

function SessionView({ session, answers }: { session: Session; answers: Answer[] }) {
  // Practice shows the explanation after each answer; this is the one on screen.
  const [explaining, setExplaining] = useState<string | null>(null)
  const questions = session.questionIds.flatMap((qid) => questionIn(session.id, qid) ?? [])
  const answerFor = (q: Question) => answers.find((a) => a.questionId === q.id)
  const current = explaining
    ? questions.find((q) => q.id === explaining)
    : questions.find((q) => !answerFor(q))

  if (!current) return <Results session={session} questions={questions} answers={answers} />

  const position = questions.indexOf(current) + 1
  const given = answerFor(current)

  return (
    <div className="mx-auto max-w-2xl">
      <SaveWarning />
      <div className="mb-6 flex items-center justify-between gap-4 text-sm text-muted">
        <BackToReport />
        <span>
          Question {position} of {questions.length}
        </span>
      </div>
      <div className="mb-8 h-1 overflow-hidden rounded-full bg-border/50" aria-hidden>
        <div
          className="h-full bg-accent transition-[width]"
          style={{ width: `${(answers.length / questions.length) * 100}%` }}
        />
      </div>

      {given ? (
        <>
          <Review question={current} answer={given} sessionId={session.id} focus />
          <button type="button" autoFocus className="btn-primary mt-6" onClick={() => setExplaining(null)}>
            {position === questions.length ? 'See results' : 'Next question'} <ArrowRight size={16} />
          </button>
        </>
      ) : (
        <Ask
          key={current.id}
          question={current}
          sessionId={session.id}
          onAnswer={(a) => {
            if (session.mode !== 'diagnostic') setExplaining(current.id)
            saveAnswer({ ...a, sessionId: session.id, questionId: current.id })
          }}
        />
      )}
    </div>
  )
}

const INSTRUCTION = {
  single: 'Select one',
  multi: 'Select all that apply',
  flaw: 'Select the step that is wrong',
}

function Designs({ question: q }: { question: Question }) {
  if (!('designs' in q) || !q.designs) return null
  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      {q.designs.map((d) => (
        <div key={d.title} className="rounded-lg border border-border p-4 text-sm">
          <p className="font-semibold">{d.title}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {d.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function parseNumber(text: string): number | undefined {
  const cleaned = text.replace(/[,\s]/g, '')
  if (!/^\d*\.?\d+$/.test(cleaned)) return undefined
  return Number(cleaned)
}

function Ask({
  question: q,
  sessionId,
  onAnswer,
}: {
  question: Question
  sessionId: string
  onAnswer: (a: Pick<Answer, 'choice' | 'value' | 'sure'>) => void
}) {
  const [choice, setChoice] = useState<number[]>([])
  const [text, setText] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const order = useMemo(() => optionOrder(q, sessionId), [q, sessionId])

  useEffect(() => {
    heading.current?.focus()
    window.scrollTo({ top: 0 })
  }, [])

  const value = parseNumber(text)
  // For an ordering question, `choice` stays empty until something is moved. The
  // starting order is never the right one.
  const ready = q.kind === 'numeric' ? value !== undefined : choice.length > 0
  const submit = (sure: boolean) => onAnswer(q.kind === 'numeric' ? { value, sure } : { choice, sure })

  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <span className="text-sm text-muted">{getArea(q.area).title}</span>
        <DifficultyBadge difficulty={q.difficulty} size="sm" />
      </div>
      <h1 ref={heading} tabIndex={-1} className="text-xl font-semibold leading-relaxed outline-none">
        {q.prompt}
      </h1>
      <Designs question={q} />

      {q.kind === 'order' ? (
        <OrderInput
          options={q.options}
          order={choice.length ? choice : order}
          onChange={setChoice}
        />
      ) : q.kind === 'numeric' ? (
        <div className="mt-6">
          <label htmlFor="value" className="mb-2 block text-sm text-muted">
            Your estimate, in {q.unit}
          </label>
          <input
            id="value"
            inputMode="decimal"
            autoComplete="off"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-describedby="value-hint"
            className="w-48 rounded-lg border border-border bg-bg px-3 py-2 outline-none focus:border-accent"
          />
          <p id="value-hint" className="mt-2 text-sm text-muted">
            {text.trim() && value === undefined
              ? 'Enter digits only, for example 1500 or 2.5.'
              : 'A sensible approximation is enough.'}
          </p>
        </div>
      ) : (
        <fieldset className="mt-6 space-y-3">
          <legend className="mb-3 text-sm text-muted">
            {INSTRUCTION[q.kind]}
          </legend>
          {order.map((i, position) => {
            const checked = choice.includes(i)
            return (
              <label
                key={i}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                  checked ? 'border-accent bg-accentSoft/40' : 'border-border bg-surface hover:border-accent'
                }`}
              >
                <input
                  type={q.kind === 'multi' ? 'checkbox' : 'radio'}
                  name="choice"
                  checked={checked}
                  onChange={() =>
                    setChoice(
                      q.kind !== 'multi'
                        ? [i]
                        : checked
                          ? choice.filter((c) => c !== i)
                          : [...choice, i],
                    )
                  }
                  className="mt-1 accent-accent"
                />
                <span>
                  {q.kind === 'flaw' && `${position + 1}. `}
                  {q.options[i]}
                </span>
              </label>
            )
          })}
        </fieldset>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn-primary disabled:opacity-40"
          disabled={!ready}
          onClick={() => submit(true)}
        >
          I’m confident
        </button>
        <button
          type="button"
          className="btn disabled:opacity-40"
          disabled={!ready}
          onClick={() => submit(false)}
        >
          I’m guessing
        </button>
        <button
          type="button"
          className="px-2 py-2 text-sm text-muted hover:text-text"
          onClick={() => onAnswer({ choice: [], sure: false })}
        >
          I don’t know
        </button>
      </div>
      <p className="mt-3 text-sm text-muted">
        Both buttons submit your answer. Be honest: it separates what you know from lucky guesses.
      </p>
    </div>
  )
}

function ordinal(n: number): string {
  return ['1st', '2nd', '3rd'][n - 1] ?? `${n}th`
}

function rounded(n: number): string {
  return Number(n.toPrecision(4)).toLocaleString()
}

function Review({
  question: q,
  answer,
  sessionId,
  focus = false,
}: {
  question: Question
  answer: Answer
  sessionId: string
  focus?: boolean
}) {
  const Heading = focus ? 'h1' : 'h3'
  return (
    <div>
      <div role={focus ? 'status' : undefined}>
        <OutcomeLabel outcome={outcomeOf(q, answer)} />
      </div>
      <Heading className="mt-2 font-semibold leading-relaxed">{q.prompt}</Heading>
      <Designs question={q} />
      {q.kind === 'order' ? (
        <div className="mt-3 text-sm">
          <p className="mb-1.5 font-medium">The right order</p>
          <ol className="space-y-1.5">
            {q.options.map((option, i) => {
              const yours = answer.choice?.indexOf(i) ?? -1
              return (
                <li key={i} className="flex justify-between gap-4">
                  <span>
                    {i + 1}. {option}
                  </span>
                  {yours >= 0 && (
                    <span className={`shrink-0 ${yours === i ? 'text-good' : 'text-bad'}`}>
                      {yours === i ? 'You agreed' : `You put it ${ordinal(yours + 1)}`}
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </div>
      ) : q.kind === 'numeric' ? (
        <p className="mt-3 text-sm">
          {isBlank(answer)
            ? 'You did not answer.'
            : `You answered ${answer.value?.toLocaleString()} ${q.unit}.`}{' '}
          {q.accept[0] === q.accept[1]
            ? `The answer is ${rounded(q.accept[0])}.`
            : `Full marks for ${rounded(q.accept[0])} to ${rounded(q.accept[1])}.`}
        </p>
      ) : (
        <ul className="mt-3 space-y-1.5 text-sm">
          {optionOrder(q, sessionId).map((i, position) => {
            const correct = q.answer.includes(i)
            const picked = answer.choice?.includes(i)
            return (
              <li key={i} className={`flex justify-between gap-4 ${correct ? 'font-medium' : 'text-muted'}`}>
                <span>
                  {q.kind === 'flaw' && `${position + 1}. `}
                  {q.options[i]}
                </span>
                <span className="shrink-0 text-right">
                  {correct && picked && <span className="text-good">Your answer, correct</span>}
                  {correct && !picked && <span className="text-good">{q.kind === 'flaw' ? 'This is the mistake' : 'Correct answer'}</span>}
                  {!correct && picked && <span className="text-bad">Your answer</span>}
                </span>
              </li>
            )
          })}
        </ul>
      )}
      <p className="mt-4 max-w-prose leading-relaxed">{q.explain}</p>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        {q.drill && <StudyLink item={{ kind: 'drill', slug: q.drill }} />}
        <StudyLink item={{ kind: 'topic', slug: q.topic }} />
      </div>
    </div>
  )
}

function Results({
  session,
  questions,
  answers,
}: {
  session: Session
  questions: Question[]
  answers: Answer[]
}) {
  const navigate = useNavigate()
  const [noneDue, setNoneDue] = useState(false)
  const lesson = session.topic ? getTopic(session.topic) : undefined
  const reviewed = questions.flatMap((question) => {
    const answer = answers.find((a) => a.questionId === question.id)
    return answer ? [{ question, answer, outcome: outcomeOf(question, answer) }] : []
  })
  const right = reviewed.filter((r) => r.outcome === 'right' || r.outcome === 'lucky').length
  const toReview = reviewed.filter((r) => r.outcome !== 'right')
  const known = reviewed.filter((r) => r.outcome === 'right')

  const again = () => {
    const next = startPractice(session.areas)
    if (next) navigate(`/evaluate/session/${next}`)
    else setNoneDue(true)
  }

  return (
    <div className="mx-auto max-w-2xl">
      <SaveWarning />
      <BackToReport />
      <h1 className="mt-6 text-3xl font-bold">
        {right} of {reviewed.length} correct
      </h1>
      <p className="mt-2 text-muted">
        {session.mode === 'diagnostic'
          ? 'Your report shows what this says about each skill area and what to study first.'
          : lesson
            ? `Lesson: ${lesson.title}`
            : `Practice: ${session.areas.map((a) => getArea(a).title).join(', ')}`}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        {session.planTask ? (
          <Link to="/evaluate/plan" className="btn-primary hover:no-underline">
            Back to your plan <ArrowRight size={16} />
          </Link>
        ) : (
          <Link to="/evaluate" className="btn-primary hover:no-underline">
            See your report <ArrowRight size={16} />
          </Link>
        )}
        {lesson && (
          <Link to={`/topic/${lesson.slug}`} className="btn hover:no-underline">
            Back to the lesson
          </Link>
        )}
        {session.mode !== 'diagnostic' && (
          <button type="button" className="btn" onClick={again}>
            Practise more{lesson && ' in this area'}
          </button>
        )}
      </div>
      {noneDue && (
        <p role="status" className="mt-4 text-sm">
          You have answered every question here for now. The ones you missed come back after a day.
        </p>
      )}

      {toReview.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-semibold">Worth reviewing ({toReview.length})</h2>
          <div className="space-y-4">
            {toReview.map(({ question, answer }) => (
              <div key={question.id} className="card">
                <Review question={question} answer={answer} sessionId={session.id} />
              </div>
            ))}
          </div>
        </section>
      )}
      {known.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-semibold">Answered confidently ({known.length})</h2>
          <div className="space-y-3">
            {known.map(({ question, answer }) => (
              <details key={question.id} className="card">
                <summary className="cursor-pointer text-sm">{question.prompt}</summary>
                <div className="mt-4">
                  <Review question={question} answer={answer} sessionId={session.id} />
                </div>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
