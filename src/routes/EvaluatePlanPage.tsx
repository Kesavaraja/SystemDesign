import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BackToReport, SaveWarning } from '../components/evaluate/parts'
import { PlanTasks } from '../components/evaluate/PlanTasks'
import type { EvaluationData } from '../evaluate/engine.ts'
import {
  addDays,
  dayOf,
  daysBetween,
  isTaskDone,
  MAX_DAYS,
  type Plan,
  type PlanTask,
} from '../evaluate/plan.ts'
import { deletePlan, savePlan, useEvaluation } from '../evaluate/store.ts'
import { useRouteMeta } from '../lib/meta'

const NEXT_DAYS = 7

function dayTitle(day: string, today: string): string {
  if (day === today) return 'Today'
  if (day === addDays(today, 1)) return 'Tomorrow'
  return new Date(`${day}T12:00`).toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

export function EvaluatePlanPage() {
  useRouteMeta({
    title: 'Study plan',
    description: 'A day-by-day plan up to your interview, built from your weak areas.',
  })
  const data = useEvaluation()
  const [today] = useState(() => dayOf(Date.now()))
  const { plan } = data

  return (
    <div className="mx-auto max-w-3xl">
      <SaveWarning />
      <BackToReport />
      <h1 className="mt-6 text-3xl font-bold">Study plan</h1>
      {plan && plan.interview >= today ? (
        <PlanView plan={plan} data={data} today={today} />
      ) : (
        <NewPlan data={data} today={today} />
      )}
    </div>
  )
}

function NewPlan({ data, today }: { data: EvaluationData; today: string }) {
  const measured = data.answers.length > 0 || data.designs.length > 0
  return (
    <>
      <p className="mt-3 max-w-prose text-muted">
        {data.plan && 'Your interview date has passed. Choose a new one to plan again. '}
        Enter your interview date and how much time you have. You get a list for each day:
        lessons from your weakest areas with questions after each, a full design every week, and a
        diagnostic every two weeks.
      </p>
      {!measured && (
        <p className="mt-4 max-w-prose rounded-lg border border-border bg-surface px-4 py-3 text-sm">
          You have no results yet, so the plan cannot tell your weak areas from your strong ones.{' '}
          <Link to="/evaluate">Take the diagnostic first</Link>, or make a plan now and update it
          later.
        </p>
      )}
      <PlanForm today={today} action="Make my plan" onSave={savePlan} />
    </>
  )
}

function PlanForm({
  today,
  plan,
  action,
  onSave,
}: {
  today: string
  plan?: Plan
  action: string
  onSave: (interview: string, minutesPerDay: number) => void
}) {
  const tomorrow = addDays(today, 1)
  const [interview, setInterview] = useState(
    plan && plan.interview >= tomorrow ? plan.interview : addDays(today, 28),
  )
  const [minutes, setMinutes] = useState(plan?.minutesPerDay ?? 40)
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(interview) && interview >= tomorrow
  const field =
    'mt-2 block rounded-lg border border-border bg-bg px-3 py-2 outline-none focus:border-accent'

  return (
    <form
      className="mt-8"
      onSubmit={(e) => {
        e.preventDefault()
        if (valid) onSave(interview, minutes)
      }}
    >
      <div className="flex flex-wrap gap-x-8 gap-y-5">
        <label className="text-sm font-medium">
          Interview date
          <input
            type="date"
            required
            min={tomorrow}
            value={interview}
            onChange={(e) => setInterview(e.target.value)}
            className={field}
          />
        </label>
        <label className="text-sm font-medium">
          Time per day
          <select
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className={field}
          >
            {[20, 40, 60, 100].map((m) => (
              <option key={m} value={m}>
                {m} minutes
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="mt-3 text-sm text-muted">
        {valid
          ? 'Once a week there is a full design, which takes about an hour.'
          : 'Choose a date from tomorrow onwards.'}
      </p>
      <button type="submit" className="btn-primary mt-5 disabled:opacity-40" disabled={!valid}>
        {action}
      </button>
    </form>
  )
}

function PlanView({ plan, data, today }: { plan: Plan; data: EvaluationData; today: string }) {
  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState('')
  const daysLeft = daysBetween(today, plan.interview)
  const done = plan.tasks.filter((t) => isTaskDone(t, plan, data))
  const isOpen = (t: PlanTask) => !done.includes(t)
  const overdue = plan.tasks.filter((t) => t.day < today && isOpen(t))
  const todays = plan.tasks.filter((t) => t.day === today)
  const later = plan.tasks.filter((t) => t.day > today)
  const laterDays = [...new Set(later.map((t) => t.day))]
  const lastPlanned = plan.tasks.reduce((a, t) => (t.day > a ? t.day : a), today)
  const cutShort = lastPlanned < addDays(plan.interview, -1) && daysLeft > MAX_DAYS

  const update = (interview: string, minutes: number) => {
    savePlan(interview, minutes)
    setEditing(false)
    setMessage('Plan updated from today, using your latest scores.')
  }
  const dayList = (days: string[]) =>
    days.map((day) => (
      <div key={day}>
        <h3 className="mb-3 text-sm font-medium text-muted">{dayTitle(day, today)}</h3>
        <PlanTasks tasks={later.filter((t) => t.day === day)} plan={plan} data={data} />
      </div>
    ))

  return (
    <>
      <p className="mt-3 text-lg">
        {daysLeft === 0
          ? 'Your interview is today. Good luck.'
          : `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} until your interview`}
      </p>
      <p className="mt-1 text-sm text-muted">
        {done.length} of {plan.tasks.length} tasks done
      </p>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-border/50"
        role="progressbar"
        aria-label="Tasks done"
        aria-valuenow={done.length}
        aria-valuemin={0}
        aria-valuemax={plan.tasks.length}
      >
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${(done.length / Math.max(1, plan.tasks.length)) * 100}%` }}
        />
      </div>

      {overdue.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">Catch up ({overdue.length})</h2>
          <p className="mb-4 mt-1 text-sm text-muted">
            Left from earlier days. If this is too much, update the plan: it starts again from today
            and spreads the important ones out.
          </p>
          <div className="card">
            <PlanTasks tasks={overdue} plan={plan} data={data} actions />
          </div>
        </section>
      )}

      {daysLeft > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-semibold">Today</h2>
          <div className="card">
            {todays.length ? (
              <PlanTasks tasks={todays} plan={plan} data={data} actions />
            ) : (
              <p className="text-muted">
                Nothing planned today.{' '}
                {!later.length && 'You have reached the end of this plan, so update it to go on.'}
              </p>
            )}
          </div>
        </section>
      )}

      {laterDays.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-semibold">Coming up</h2>
          <div className="card space-y-7">{dayList(laterDays.slice(0, NEXT_DAYS))}</div>
          {laterDays.length > NEXT_DAYS && (
            <details className="mt-4">
              <summary className="cursor-pointer text-sm text-accent">
                Show {laterDays.length - NEXT_DAYS} more days
              </summary>
              <div className="card mt-4 space-y-7">{dayList(laterDays.slice(NEXT_DAYS))}</div>
            </details>
          )}
          {cutShort && (
            <p className="mt-4 text-sm text-muted">
              This covers the next {MAX_DAYS / 7} weeks. Update the plan as you go, and it will move
              towards your interview with your latest scores.
            </p>
          )}
        </section>
      )}

      <section className="mt-12 border-t border-border/60 pt-8">
        <h2 className="text-xl font-semibold">Change the plan</h2>
        <p className="mt-2 max-w-prose text-sm text-muted">
          Updating keeps what you have done and plans the rest again from today. Do it after a
          diagnostic, or when you fall behind.
        </p>
        {editing ? (
          <PlanForm today={today} plan={plan} action="Save changes" onSave={update} />
        ) : (
          <div className="mt-4 flex flex-wrap gap-3">
            {daysLeft > 0 && (
              <button
                type="button"
                className="btn"
                onClick={() => update(plan.interview, plan.minutesPerDay)}
              >
                Update from today
              </button>
            )}
            <button type="button" className="btn" onClick={() => setEditing(true)}>
              Change date or time
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                if (confirm('Delete this study plan? Your results are kept.')) deletePlan()
              }}
            >
              Delete plan
            </button>
          </div>
        )}
        <p role="status" className="mt-4 text-sm">
          {message}
        </p>
      </section>
    </>
  )
}
