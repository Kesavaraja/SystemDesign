import { Download, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DiagramView } from '../components/evaluate/DiagramView'
import { BackToReport, SaveWarning } from '../components/evaluate/parts'
import { ProgressCharts } from '../components/evaluate/ProgressCharts'
import { getInterview, getTopic } from '../content'
import { getArea } from '../evaluate/areas.ts'
import { DESIGN_SECTIONS } from '../evaluate/designSections.ts'
import {
  correctness,
  designScore,
  type DesignAttempt,
  type EvaluationData,
  type Session,
} from '../evaluate/engine.ts'
import { questionIn } from '../evaluate/questions.ts'
import {
  clearEvaluation,
  exportEvaluation,
  importEvaluation,
  useEvaluation,
} from '../evaluate/store.ts'

const MARK_LABEL = { covered: 'Covered', partly: 'Partly', missed: 'Missed' }

function formatDate(at: number): string {
  return new Date(at).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function EvaluateHistoryPage() {
  const data = useEvaluation()
  const entries = [
    ...data.sessions.map((s) => ({ at: s.finishedAt ?? s.startedAt, session: s, design: undefined })),
    ...data.designs.map((d) => ({ at: d.at, session: undefined, design: d })),
  ].sort((a, b) => b.at - a.at)

  return (
    <div className="mx-auto max-w-3xl">
      <SaveWarning />
      <BackToReport />
      <h1 className="mt-6 text-3xl font-bold">Progress and history</h1>
      {entries.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">Scores over time</h2>
          <ProgressCharts data={data} />
        </section>
      )}
      {entries.length === 0 ? (
        <p className="mt-4 text-muted">
          Nothing here yet. <Link to="/evaluate">Take the diagnostic</Link> to get started.
        </p>
      ) : (
        <>
          <h2 className="mt-14 text-xl font-semibold">Everything you have done</h2>
          <ul className="mt-4 divide-y divide-border/60 rounded-xl border border-border bg-surface">
          {entries.map((e) => (
            <li key={e.session?.id ?? e.design?.id}>
              {e.session ? (
                <SessionEntry session={e.session} data={data} at={e.at} />
              ) : (
                <DesignEntry attempt={e.design} />
              )}
            </li>
          ))}
        </ul>
        </>
      )}
      <Backup data={data} />
    </div>
  )
}

function SessionEntry({ session, data, at }: { session: Session; data: EvaluationData; at: number }) {
  const answers = data.answers.filter((a) => a.sessionId === session.id)
  const right = answers.filter((a) => {
    const q = questionIn(session.id, a.questionId)
    return q && correctness(q, a) === 1
  }).length
  return (
    <Link
      to={`/evaluate/session/${session.id}`}
      className="flex items-center justify-between gap-6 px-5 py-4 text-text hover:bg-accentSoft/20 hover:no-underline"
    >
      <span>
        <span className="font-medium">
          {session.mode === 'diagnostic'
            ? 'Diagnostic'
            : session.topic
              ? `Lesson: ${getTopic(session.topic)?.title ?? session.topic}`
              : `Practice: ${session.areas.map((a) => getArea(a).title).join(', ')}`}
        </span>
        <span className="mt-0.5 block text-sm text-muted">{formatDate(at)}</span>
      </span>
      <span className="shrink-0 text-sm">
        {session.finishedAt
          ? `${right} of ${answers.length} correct`
          : `Unfinished, ${answers.length} of ${session.questionIds.length} answered`}
      </span>
    </Link>
  )
}

function DesignEntry({ attempt }: { attempt: DesignAttempt }) {
  const q = getInterview(attempt.slug)
  return (
    <details className="px-5 py-4">
      <summary className="cursor-pointer">
        <span className="font-medium">{q?.title ?? attempt.slug}</span>
        <span className="ml-3 text-sm text-muted">
          {formatDate(attempt.at)}, self-marked {designScore(attempt.marks)}%
          {attempt.minutes !== undefined && `, ${attempt.minutes} min`}
        </span>
      </summary>
      <ul className="mt-4 space-y-1.5 text-sm">
        {attempt.marks.map((m, i) => (
          <li key={i} className="flex justify-between gap-6">
            <span>
              {q?.rubric?.[i] ?? `Rubric item ${i + 1}`}
              {attempt.proof?.[i] && (
                <span className="mt-0.5 block text-muted">“{attempt.proof[i]}”</span>
              )}
            </span>
            <span className="shrink-0 text-muted">{MARK_LABEL[m]}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6 space-y-4">
        {attempt.sections.map((text, i) =>
          text.trim() ? (
            <div key={i}>
              <h3 className="text-sm font-medium text-muted">{DESIGN_SECTIONS[i]?.title}</h3>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed">{text}</p>
            </div>
          ) : null,
        )}
        {attempt.diagram && attempt.diagram.nodes.length > 0 && (
          <div>
            <h3 className="mb-2 text-sm font-medium text-muted">Diagram</h3>
            <DiagramView diagram={attempt.diagram} />
          </div>
        )}
      </div>
    </details>
  )
}

function Backup({ data }: { data: EvaluationData }) {
  const file = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState<string | null>(null)
  const [clearing, setClearing] = useState(false)
  const hasData = data.answers.length > 0 || data.designs.length > 0

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportEvaluation()], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `design-ladder-evaluation-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const restore = (raw: string) => {
    setPending(null)
    setMessage(
      importEvaluation(raw)
        ? 'Backup restored.'
        : 'That file is not an evaluation backup, so nothing was changed.',
    )
  }

  return (
    <section className="mt-14">
      <h2 className="text-xl font-semibold">Backup</h2>
      <p className="mt-2 max-w-prose text-sm text-muted">
        Results are stored only in this browser. Clearing its site data deletes them, so download a
        copy now and then.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn disabled:opacity-40" disabled={!hasData} onClick={download}>
          <Download size={16} /> Download backup
        </button>
        <button type="button" className="btn" onClick={() => file.current?.click()}>
          <Upload size={16} /> Restore backup
        </button>
        <button
          type="button"
          className="btn disabled:opacity-40"
          disabled={!hasData}
          onClick={() => setClearing(true)}
        >
          <Trash2 size={16} /> Delete all results
        </button>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label="Backup file"
          onChange={async (e) => {
            const picked = e.target.files?.[0]
            e.target.value = ''
            if (!picked) return
            const raw = await picked.text()
            if (hasData) setPending(raw)
            else restore(raw)
          }}
        />
      </div>
      {pending !== null && (
        <Confirm
          text="Restoring replaces all the results in this browser."
          action="Replace my results"
          onConfirm={() => restore(pending)}
          onCancel={() => setPending(null)}
        />
      )}
      {clearing && (
        <Confirm
          text="This deletes every answer and design in this browser. It cannot be undone."
          action="Delete all results"
          onConfirm={() => {
            clearEvaluation()
            setClearing(false)
            setMessage('All results deleted.')
          }}
          onCancel={() => setClearing(false)}
        />
      )}
      <p role="status" className="mt-4 text-sm">
        {message}
      </p>
    </section>
  )
}

function Confirm({
  text,
  action,
  onConfirm,
  onCancel,
}: {
  text: string
  action: string
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <div className="mt-4 rounded-lg border border-bad p-4">
      <p className="text-sm">{text}</p>
      <div className="mt-3 flex gap-3">
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="btn border-bad text-bad hover:border-bad" onClick={onConfirm}>
          {action}
        </button>
      </div>
    </div>
  )
}
