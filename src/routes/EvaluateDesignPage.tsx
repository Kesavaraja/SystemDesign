import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AiOpinion, OpinionNote } from '../components/evaluate/AiOpinion'
import { DiagramEditor } from '../components/evaluate/DiagramEditor'
import { DiagramView } from '../components/evaluate/DiagramView'
import { InterviewClock } from '../components/evaluate/InterviewClock'
import { SaveWarning } from '../components/evaluate/parts'
import { getInterview } from '../content'
import { MINUTE, usedMs } from '../evaluate/clock.ts'
import { DESIGN_SECTIONS } from '../evaluate/designSections.ts'
import { describeDiagram, EMPTY_DIAGRAM } from '../evaluate/diagram.ts'
import type { Mark } from '../evaluate/engine.ts'
import { proofOptions } from '../evaluate/sentences.ts'
import {
  clearDraft,
  loadDraft,
  saveDesign,
  saveDraft,
  type DesignDraft,
} from '../evaluate/store.ts'
import type { InterviewQuestion } from '../types'

const SECTION_TITLES = DESIGN_SECTIONS.map((s) => s.title)
/** The diagram belongs with the high-level design. */
const DIAGRAM_SECTION = 2

const MARKS: { value: Mark; label: string }[] = [
  { value: 'covered', label: 'Covered' },
  { value: 'partly', label: 'Partly' },
  { value: 'missed', label: 'Missed' },
]

export function EvaluateDesignPage() {
  const { slug } = useParams<{ slug: string }>()
  const q = slug ? getInterview(slug) : undefined
  if (!q?.rubric?.length) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-muted">There is no design exercise at this address.</p>
        <BackToDesigns />
      </div>
    )
  }
  return <Exercise key={q.slug} q={q} rubric={q.rubric} />
}

function BackToDesigns() {
  return (
    <Link to="/evaluate/design" className="text-sm text-muted hover:text-text">
      <ArrowLeft size={14} className="inline" /> All designs
    </Link>
  )
}

function emptyDraft(rubric: string[]): DesignDraft {
  return { phase: 'write', sections: DESIGN_SECTIONS.map(() => ''), marks: rubric.map(() => null) }
}

function Exercise({ q, rubric }: { q: InterviewQuestion; rubric: string[] }) {
  const navigate = useNavigate()
  const [draft, setDraft] = useState<DesignDraft>(() => {
    const saved = loadDraft(q.slug)
    if (!saved || saved.marks.length === rubric.length) return saved ?? emptyDraft(rubric)
    // The rubric was edited since this draft was saved, so the marks no longer line up.
    return { ...saved, phase: 'write', marks: rubric.map(() => null), proof: undefined, opinion: undefined }
  })
  const [saved, setSaved] = useState(true)
  const latest = useRef(draft)
  const { phase, sections, marks, clock } = draft
  const diagram = draft.diagram ?? EMPTY_DIAGRAM
  const proof = draft.proof ?? []

  const update = (patch: Partial<DesignDraft>) => {
    latest.current = { ...latest.current, ...patch }
    setDraft(latest.current)
    setSaved(saveDraft(q.slug, latest.current))
  }

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [phase])

  const evidence = proofOptions(SECTION_TITLES, sections, diagram)
  const written = evidence.length > 0
  const unfinished = marks.filter((m, i) => m === null || (m !== 'missed' && !proof[i])).length
  const Reference = q.Component

  const startMarking = () => {
    const lines = new Set(evidence.flatMap((g) => g.lines))
    update({
      phase: 'mark',
      clock: clock && { spent: usedMs(clock, Date.now()) },
      // Drop proof that was edited away since the last time it was marked.
      proof: rubric.map((_, i) => (proof[i] && lines.has(proof[i]) ? proof[i] : null)),
    })
  }

  const finish = () => {
    saveDesign({
      slug: q.slug,
      sections,
      marks: marks.map((m) => m ?? 'missed'),
      proof: rubric.map((_, i) => (marks[i] === 'missed' ? null : (proof[i] ?? null))),
      diagram: diagram.nodes.length ? diagram : undefined,
      minutes: clock && Math.max(1, Math.round(clock.spent / MINUTE)),
    })
    clearDraft(q.slug)
    navigate('/evaluate')
  }

  return (
    <div className={phase === 'write' ? 'mx-auto max-w-3xl' : ''}>
      <SaveWarning />
      <BackToDesigns />
      <h1 className="mt-6 text-3xl font-bold">{q.title}</h1>
      <p className="mt-3 max-w-prose text-muted">{q.prompt}</p>

      {phase === 'write' ? (
        <>
          <InterviewClock clock={clock} onChange={(next) => update({ clock: next })} />
          <div className="mt-10 space-y-8">
            {DESIGN_SECTIONS.map((s, i) => (
              <div key={s.title}>
                <label htmlFor={`section-${i}`} className="font-semibold">
                  {s.title}
                  {clock && (
                    <span className="font-normal text-muted"> (about {s.minutes} minutes)</span>
                  )}
                </label>
                <p id={`section-${i}-hint`} className="mt-1 text-sm text-muted">
                  {s.hint}
                </p>
                <textarea
                  id={`section-${i}`}
                  aria-describedby={`section-${i}-hint`}
                  rows={5}
                  value={sections[i] ?? ''}
                  onChange={(e) =>
                    update({
                      opinion: undefined,
                      sections: DESIGN_SECTIONS.map((_, j) =>
                        j === i ? e.target.value : (sections[j] ?? ''),
                      ),
                    })
                  }
                  className="mt-3 w-full rounded-lg border border-border bg-surface px-4 py-3 leading-relaxed outline-none focus:border-accent"
                />
                {i === DIAGRAM_SECTION && (
                  <div className="mt-5">
                    <h3 className="mb-3 text-sm font-medium">Diagram (optional)</h3>
                    <DiagramEditor
                      value={diagram}
                      onChange={(next) => update({ diagram: next, opinion: undefined })}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              className="btn-primary disabled:opacity-40"
              disabled={!written}
              onClick={startMarking}
            >
              Mark my answer <ArrowRight size={16} />
            </button>
            <p className="text-sm text-muted">
              {!written
                ? 'Write something first. The rubric appears in the next step.'
                : saved
                  ? 'Draft saved in this browser.'
                  : 'Your browser is not saving this draft. Copy it somewhere safe before you leave.'}
            </p>
          </div>
        </>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <section>
            <h2 className="mb-4 text-xl font-semibold">Your answer</h2>
            <div className="card space-y-6">
              {DESIGN_SECTIONS.map((s, i) => (
                <div key={s.title}>
                  <h3 className="text-sm font-medium text-muted">{s.title}</h3>
                  <p className="mt-1 whitespace-pre-wrap break-words leading-relaxed">
                    {sections[i]?.trim() ||
                      (i === DIAGRAM_SECTION && diagram.nodes.length > 0 ? null : (
                        <span className="text-muted">Left blank</span>
                      ))}
                  </p>
                  {i === DIAGRAM_SECTION && diagram.nodes.length > 0 && (
                    <div className="mt-4">
                      <DiagramView diagram={diagram} />
                    </div>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              className="btn mt-4"
              onClick={() =>
                update({
                  phase: 'write',
                  clock: clock && { spent: clock.spent, startedAt: Date.now() },
                })
              }
            >
              <ArrowLeft size={16} /> Edit my answer
            </button>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Rubric</h2>
            <p className="mb-4 mt-1 text-sm text-muted">
              For Covered or Partly, choose the sentence that says it. If you cannot find one, it
              counts as missed, even if you thought of it.
            </p>
            <AiOpinion
              design={{
                prompt: q.prompt,
                rubric,
                sections: DESIGN_SECTIONS.map((s, i) => ({
                  title: s.title,
                  text: sections[i] ?? '',
                })),
                diagram: describeDiagram(diagram),
              }}
              opinion={draft.opinion}
              onOpinion={(opinion) => update({ opinion })}
            />
            <div className="space-y-4">
              {rubric.map((item, i) => (
                <fieldset key={item} className="card">
                  <legend className="sr-only">{item}</legend>
                  <p aria-hidden>{item}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {MARKS.map((m) => (
                      <label
                        key={m.value}
                        className={`cursor-pointer rounded-lg border px-3 py-1.5 text-sm transition focus-within:ring-2 focus-within:ring-accent ${
                          marks[i] === m.value
                            ? 'border-accent bg-accentSoft font-medium'
                            : 'border-border text-muted hover:border-accent'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`mark-${i}`}
                          className="sr-only"
                          checked={marks[i] === m.value}
                          onChange={() =>
                            update({
                              marks: marks.map((old, j) => (j === i ? m.value : old)),
                            })
                          }
                        />
                        {m.label}
                      </label>
                    ))}
                  </div>
                  {marks[i] && marks[i] !== 'missed' && (
                    <div className="mt-4">
                      <label htmlFor={`proof-${i}`} className="text-sm text-muted">
                        Which sentence says it?
                      </label>
                      <select
                        id={`proof-${i}`}
                        value={proof[i] ?? ''}
                        onChange={(e) =>
                          update({
                            proof: rubric.map((_, j) =>
                              j === i ? e.target.value || null : (proof[j] ?? null),
                            ),
                          })
                        }
                        className="mt-1 block w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
                      >
                        <option value="">Choose a sentence</option>
                        {evidence.map((g) => (
                          <optgroup key={g.title} label={g.title}>
                            {g.lines.map((line) => (
                              <option key={line} value={line}>
                                {line.length > 110 ? `${line.slice(0, 109)}…` : line}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                      {proof[i] && (
                        <blockquote className="mt-3 break-words border-l-2 border-accent pl-3 text-sm">
                          {proof[i]}
                        </blockquote>
                      )}
                    </div>
                  )}
                  {draft.opinion?.[i] && <OpinionNote item={draft.opinion[i]} />}
                </fieldset>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                className="btn-primary disabled:opacity-40"
                disabled={unfinished > 0}
                onClick={finish}
              >
                Add to my evaluation
              </button>
              {unfinished > 0 && (
                <p className="text-sm text-muted">
                  {unfinished} {unfinished === 1 ? 'item needs' : 'items need'} a mark or a sentence
                </p>
              )}
            </div>
          </section>

          <details className="card lg:col-span-2">
            <summary className="cursor-pointer font-semibold">Reference answer</summary>
            <div className="prose-topic mt-4">
              <Reference />
            </div>
          </details>
        </div>
      )}
    </div>
  )
}
