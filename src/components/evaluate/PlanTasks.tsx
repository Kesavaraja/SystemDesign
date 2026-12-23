import { BookOpen, PenLine, Repeat, Target } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getInterview, getTopic } from '../../content'
import { getArea } from '../../evaluate/areas.ts'
import type { EvaluationData } from '../../evaluate/engine.ts'
import { isTaskDone, TASK_MINUTES, type Plan, type PlanTask } from '../../evaluate/plan.ts'
import {
  setTaskDone,
  startDiagnostic,
  startLesson,
  startPractice,
} from '../../evaluate/store.ts'

const ICON: Record<PlanTask['kind'], ReactNode> = {
  lesson: <BookOpen size={16} />,
  practice: <Repeat size={16} />,
  design: <PenLine size={16} />,
  diagnostic: <Target size={16} />,
}

function describe(task: PlanTask): { title: string; detail: string } {
  switch (task.kind) {
    case 'lesson':
      return {
        title: getTopic(task.topic)?.title ?? task.topic,
        detail: `Read the lesson, then answer up to five questions. ${getArea(task.area).title}`,
      }
    case 'practice':
      return { title: `Practise: ${getArea(task.area).title}`, detail: 'Up to five questions' }
    case 'design':
      return {
        title: `Full design: ${getInterview(task.slug)?.title ?? task.slug}`,
        detail: 'Write it against the clock, then mark it',
      }
    case 'diagnostic':
      return { title: 'Diagnostic', detail: '20 questions, to see what has changed' }
  }
}

export function PlanTasks({
  tasks,
  plan,
  data,
  actions = false,
}: {
  tasks: PlanTask[]
  plan: Plan
  data: EvaluationData
  /** Show the buttons that start each task. */
  actions?: boolean
}) {
  return (
    <ul className="divide-y divide-border/60">
      {tasks.map((t) => (
        <TaskRow key={t.id} task={t} plan={plan} data={data} actions={actions} />
      ))}
    </ul>
  )
}

function TaskRow({
  task,
  plan,
  data,
  actions,
}: {
  task: PlanTask
  plan: Plan
  data: EvaluationData
  actions: boolean
}) {
  const navigate = useNavigate()
  const [nothingDue, setNothingDue] = useState(false)
  const done = isTaskDone(task, plan, data)
  const { title, detail } = describe(task)
  const open = data.sessions.find((s) => s.planTask === task.id && !s.finishedAt)

  const start = () => {
    const id =
      open?.id ??
      (task.kind === 'lesson'
        ? startLesson(task.topic, task.id)
        : task.kind === 'practice'
          ? startPractice([task.area], task.id)
          : startDiagnostic(task.id))
    if (id) navigate(`/evaluate/session/${id}`)
    else setNothingDue(true)
  }

  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          aria-label={`${title} is done`}
          checked={done}
          // Finished by its questions or design, so there is nothing to untick.
          disabled={done && !task.doneAt}
          onChange={(e) => setTaskDone(task, e.target.checked)}
          className="mt-1 h-4 w-4 shrink-0 accent-accent"
        />
        <div className="min-w-0 flex-1">
          <p className={`flex items-start gap-2 ${done ? 'text-muted' : 'font-medium'}`}>
            <span className="mt-1 shrink-0 text-muted" aria-hidden>
              {ICON[task.kind]}
            </span>
            {title}
          </p>
          <p className="mt-0.5 text-sm text-muted">
            {detail}, about {TASK_MINUTES[task.kind]} minutes
          </p>
          {actions && !done && (
            <div className="mt-3 flex flex-wrap gap-3">
              {task.kind === 'lesson' && (
                <Link to={`/topic/${task.topic}`} className="btn hover:no-underline">
                  Read the lesson
                </Link>
              )}
              {task.kind === 'design' ? (
                <Link to={`/evaluate/design/${task.slug}`} className="btn hover:no-underline">
                  Start the design
                </Link>
              ) : (
                <button type="button" className="btn" onClick={start}>
                  {open ? 'Resume the questions' : 'Answer the questions'}
                </button>
              )}
            </div>
          )}
          {nothingDue && (
            <p role="status" className="mt-3 text-sm">
              You have answered all of these recently, so there is nothing to ask yet. Tick this off
              when you are ready to move on.
            </p>
          )}
        </div>
      </div>
    </li>
  )
}
