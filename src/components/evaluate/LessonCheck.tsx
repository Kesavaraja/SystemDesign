import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { buildProfile, lessonStatuses, nextDue } from '../../evaluate/engine.ts'
import { isTaskDone } from '../../evaluate/plan.ts'
import { QUESTIONS } from '../../evaluate/questions.ts'
import { exercises, startLesson, useEvaluation } from '../../evaluate/store.ts'
import { formatDay } from '../../lib/date'
import { LessonStatusLabel } from './parts'

/** The questions at the end of a lesson. */
export function LessonCheck({ topic }: { topic: string }) {
  const navigate = useNavigate()
  const data = useEvaluation()
  const [now] = useState(() => Date.now())
  const status = useMemo(
    () => lessonStatuses(buildProfile(data, exercises).flatMap((r) => r.evidence)).get(topic),
    [data, topic],
  )
  const total = QUESTIONS.filter((q) => q.topic === topic).length
  if (!total) return null
  const due = nextDue({ topic }, data.answers) ?? 0
  const { plan } = data
  // If the study plan asks for this lesson, answering here finishes that task.
  const task = plan?.tasks.find(
    (t) => t.kind === 'lesson' && t.topic === topic && !isTaskDone(t, plan, data),
  )

  return (
    <section className="mt-12 rounded-xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold">Check what you remember</h2>
        {status && <LessonStatusLabel status={status} />}
      </div>
      {due <= now || task ? (
        <>
          <p className="mt-2 text-sm text-muted">
            {task ? (
              <>
                Up to five questions, starting with this lesson. They finish this step in{' '}
                <Link to="/evaluate/plan">your study plan</Link>.
              </>
            ) : (
              <>
                Short questions on this lesson. Your answers count towards{' '}
                <Link to="/evaluate">your evaluation</Link>.
              </>
            )}
          </p>
          <button
            type="button"
            className="btn-primary mt-4"
            onClick={() => {
              const id = startLesson(topic, task?.id)
              if (id) navigate(`/evaluate/session/${id}`)
            }}
          >
            Test yourself
          </button>
        </>
      ) : (
        <p className="mt-2 text-sm text-muted">
          You have answered every question on this lesson. The next one returns on {formatDay(due)},
          to check that it stuck. <Link to="/evaluate">See your evaluation</Link>
        </p>
      )}
    </section>
  )
}
