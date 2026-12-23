import { ArrowLeft, Calculator, Eye, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiKeyGate } from '../components/ApiKeyGate'
import { getEstimation } from '../content'
import { getApiKey, llm } from '../llm/client'

export function EstimatePage() {
  const { slug } = useParams<{ slug: string }>()
  const d = slug ? getEstimation(slug) : undefined
  const [answer, setAnswer] = useState('')
  const [work, setWork] = useState('')
  const [critique, setCritique] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasKey, setHasKey] = useState(!!getApiKey())
  const [revealed, setRevealed] = useState(false)

  if (!d) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted">Drill not found.</p>
        <Link to="/estimate" className="btn mt-4">
          <ArrowLeft size={16} /> Back
        </Link>
      </div>
    )
  }

  const submit = async () => {
    if (!answer.trim() || loading) return
    setLoading(true)
    setError(null)
    setCritique('')
    const system = `You are a staff engineer coaching a candidate on back-of-envelope estimation for L5/L6 system-design interviews. Grade the candidate's final number against the target range, review their work, and name the single biggest improvement.

Target range (strong answer): ${d.expectedRange}

Structure your critique:
1. **Final number:** compare candidate's number to target. "within range" / "high by X" / "low by X".
2. **Work review:** 3-4 bullet points on what's strong, what's missing, what's wrong. Be specific about constants (bytes per message, seconds per day, replication factor).
3. **One sentence on the biggest fix.**
4. **Letter grade:** A / B / C with one word of context.

Be rigorous, not kind. L5/L6 interviewers call out hand-waving.`
    const prompt = `Problem:\n${d.prompt}\n\nCandidate's final number: ${answer}\n\nCandidate's work:\n${work || '(no work shown)'}`
    try {
      let acc = ''
      for await (const chunk of llm.stream([{ role: 'user', content: prompt }], system)) {
        acc += chunk
        setCritique(acc)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }

  const Body = d.Component

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link to="/estimate" className="text-sm text-muted hover:text-text">
          <ArrowLeft size={14} className="inline" /> All drills
        </Link>
      </div>

      <header className="border-b border-border pb-6">
        <p className="mb-2 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-accent">
          <Calculator size={14} /> Drill
        </p>
        <h1 className="text-3xl font-bold">{d.title}</h1>
        <p className="mt-4 whitespace-pre-wrap text-text">{d.prompt}</p>
      </header>

      {d.hints && d.hints.length > 0 && (
        <details className="card">
          <summary className="cursor-pointer text-sm font-semibold">Hints ({d.hints.length})</summary>
          <ul className="mt-3 space-y-1 text-sm text-muted">
            {d.hints.map((h, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-1.5 inline-block h-1 w-1 flex-shrink-0 rounded-full bg-muted" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <section className="card">
        <h2 className="mb-3 flex items-center gap-2 font-semibold">
          <Sparkles size={16} className="text-accent" /> Your attempt
        </h2>
        {!hasKey ? (
          <>
            <ApiKeyGate onSaved={() => setHasKey(true)} />
            <button type="button" onClick={() => setRevealed((r) => !r)} className="btn mt-4">
              <Eye size={16} /> {revealed ? 'Hide' : 'Show'} reference
            </button>
          </>
        ) : (
          <>
            <label className="mb-1 block text-xs uppercase tracking-wider text-muted">Final number</label>
            <input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="e.g. 540 PB, 2.5 Gbps, 3,000 QPS"
              className="mb-4 w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <label className="mb-1 block text-xs uppercase tracking-wider text-muted">Your working</label>
            <textarea
              value={work}
              onChange={(e) => setWork(e.target.value)}
              placeholder="Show your math. The grader catches missing constants and shaky assumptions."
              rows={8}
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 font-mono text-sm outline-none focus:border-accent"
            />
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => void submit()}
                disabled={!answer.trim() || loading}
                className="btn-primary"
              >
                {loading ? 'Grading…' : 'Grade my answer'}
              </button>
              <button type="button" onClick={() => setRevealed((r) => !r)} className="btn">
                <Eye size={16} /> {revealed ? 'Hide' : 'Show'} reference
              </button>
            </div>
            {error && <p className="mt-3 text-sm text-bad">{error}</p>}
            {critique && (
              <div className="mt-5 whitespace-pre-wrap rounded-lg border border-border bg-bg/60 p-4 text-sm leading-relaxed">
                {critique}
              </div>
            )}
          </>
        )}
      </section>

      {revealed && (
        <section className="card">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted">
            Reference solution (target: {d.expectedRange})
          </h2>
          <div className="prose-topic">
            <Body />
          </div>
        </section>
      )}
    </article>
  )
}
