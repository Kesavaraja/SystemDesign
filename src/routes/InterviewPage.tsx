import { ArrowLeft, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiKeyGate } from '../components/ApiKeyGate'
import { getInterview } from '../content'
import { getApiKey, llm } from '../llm/client'

export function InterviewPage() {
  const { slug } = useParams<{ slug: string }>()
  const q = slug ? getInterview(slug) : undefined
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasKey, setHasKey] = useState(!!getApiKey())

  if (!q) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted">Question not found.</p>
        <Link to="/interview" className="btn mt-4">
          <ArrowLeft size={16} /> Back
        </Link>
      </div>
    )
  }

  const evaluate = async () => {
    if (!answer.trim() || loading) return
    setLoading(true)
    setError(null)
    setFeedback('')
    const system = `You are a senior staff engineer running a system-design interview. Critique the candidate's answer against the rubric. Be rigorous, honest, and specific. Call out what's strong, what's missing, and what's wrong. End with a score out of 10 and one sentence on what to improve first.`
    const rubric = q.rubric?.length ? `Rubric:\n- ${q.rubric.join('\n- ')}` : ''
    const prompt = `Problem: ${q.prompt}\n\n${rubric}\n\nCandidate's answer:\n${answer}`
    try {
      let acc = ''
      for await (const chunk of llm.stream([{ role: 'user', content: prompt }], system)) {
        acc += chunk
        setFeedback(acc)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }

  const Body = q.Component

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <div>
        <Link to="/interview" className="text-sm text-muted hover:text-text">
          <ArrowLeft size={14} className="inline" /> All interviews
        </Link>
      </div>

      <header className="border-b border-border pb-6">
        <h1 className="text-3xl font-bold">{q.title}</h1>
        <p className="mt-3 text-muted">{q.prompt}</p>
      </header>

      <section>
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted">Reference answer</h2>
        <div className="prose-topic">
          <Body />
        </div>
      </section>

      {q.rubric && q.rubric.length > 0 && (
        <section>
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted">Rubric</h2>
          <ul className="space-y-1 text-sm">
            {q.rubric.map((r) => (
              <li key={r} className="flex gap-2">
                <span className="mt-1.5 inline-block h-1 w-1 flex-shrink-0 rounded-full bg-accent" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card">
        <h2 className="mb-3 flex items-center gap-2 font-semibold">
          <Sparkles size={16} className="text-accent" /> Try it yourself
        </h2>
        {!hasKey ? (
          <ApiKeyGate onSaved={() => setHasKey(true)} />
        ) : (
          <>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Draft your answer. The AI will critique it against the rubric."
              rows={10}
              className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => void evaluate()}
                disabled={!answer.trim() || loading}
                className="btn-primary"
              >
                {loading ? 'Evaluating…' : 'Evaluate my answer'}
              </button>
            </div>
            {error && <p className="mt-3 text-sm text-bad">{error}</p>}
            {feedback && (
              <div className="mt-5 rounded-lg border border-border bg-bg/60 p-4 text-sm leading-relaxed whitespace-pre-wrap">
                {feedback}
              </div>
            )}
          </>
        )}
      </section>
    </article>
  )
}
