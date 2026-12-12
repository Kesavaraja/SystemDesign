import { ArrowLeft, HelpCircle, Send, Square, Timer } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiKeyGate } from '../components/ApiKeyGate'
import { getInterview } from '../content'
import { getApiKey, llm } from '../llm/client'
import type { ChatMessage } from '../types'

const DURATION_MS = 45 * 60 * 1000

function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function MockPage() {
  const { slug } = useParams<{ slug: string }>()
  const q = slug ? getInterview(slug) : undefined
  const [hasKey, setHasKey] = useState(!!getApiKey())
  const [started, setStarted] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [startTime, setStartTime] = useState(0)
  const [remaining, setRemaining] = useState(DURATION_MS)
  const [ended, setEnded] = useState(false)
  const [scoreReport, setScoreReport] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  const interviewerSystem = useMemo(() => {
    if (!q) return ''
    const rubric = q.rubric?.join('\n- ') ?? ''
    return `You are a senior staff engineer running a 45-minute system design interview for an L5/L6 role at a top tech company. You are evaluating this candidate's performance.

The problem:
${q.prompt}

The rubric (what a strong answer covers):
- ${rubric}

Your behavior:
- Start by stating the problem clearly and asking the candidate what clarifying questions they have.
- Push on vague answers: "What's the QPS?" "How does that handle failures?" "What if the primary fails?"
- Expect capacity numbers (DAU, QPS, storage/year, bandwidth). If the candidate doesn't produce them, ask.
- Expect a stated failure mode and how it's handled. If missing, ask.
- Keep your own responses tight. 1-3 sentences, ending with a specific question. Never lecture.
- Never answer for the candidate. Never hint unless the candidate explicitly asks for a hint.
- Do not reveal your rubric. Do not summarize what the candidate said.

You are the interviewer. Act like one. Do not break character.`
  }, [q])

  useEffect(() => {
    if (!started || ended) return
    const id = setInterval(() => {
      const left = DURATION_MS - (Date.now() - startTime)
      setRemaining(left)
      if (left <= 0) {
        setEnded(true)
        clearInterval(id)
      }
    }, 1000)
    return () => clearInterval(id)
  }, [started, startTime, ended])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  if (!q) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted">Mock interview not found.</p>
        <Link to="/mock" className="btn mt-4">
          <ArrowLeft size={16} /> Back
        </Link>
      </div>
    )
  }

  if (!hasKey) {
    return (
      <div className="py-8">
        <ApiKeyGate onSaved={() => setHasKey(true)} />
      </div>
    )
  }

  const streamNext = async (history: ChatMessage[]) => {
    setStreaming(true)
    setError(null)
    const assistantIdx = history.length
    setMessages([...history, { role: 'assistant', content: '' }])
    try {
      let acc = ''
      for await (const chunk of llm.stream(history, interviewerSystem)) {
        acc += chunk
        setMessages((prev) => {
          const copy = [...prev]
          copy[assistantIdx] = { role: 'assistant', content: acc }
          return copy
        })
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setMessages((prev) => prev.slice(0, -1))
    } finally {
      setStreaming(false)
    }
  }

  const begin = () => {
    setStarted(true)
    setStartTime(Date.now())
    void streamNext([{ role: 'user', content: 'Start the interview.' }])
  }

  const send = async () => {
    const text = input.trim()
    if (!text || streaming || ended) return
    const next: ChatMessage[] = [...messages, { role: 'user', content: text }]
    setInput('')
    await streamNext(next)
  }

  const askForHint = async () => {
    if (streaming || ended) return
    const next: ChatMessage[] = [
      ...messages,
      { role: 'user', content: "I'm stuck. Can you give me a small hint?" },
    ]
    await streamNext(next)
  }

  const endInterview = async () => {
    if (streaming) return
    setEnded(true)
    setScoreReport('')
    const scoringSystem = `You are the same interviewer, now writing the post-interview scorecard. Be rigorous, not kind. The candidate is being considered for L5/L6.

Produce the scorecard in this exact structure:

## Overall
One-sentence verdict. Hire / Lean hire / No hire / Strong no hire.

## Rubric scores
For each rubric item, score 1-5 and a one-line justification.
Rubric items:
${q.rubric?.map((r) => `- ${r}`).join('\n') ?? ''}

## What was strong
2-3 bullets.

## What was weak
2-3 bullets. Specific.

## The single thing to improve
One sentence. Actionable.

## Numeric score
X / 10`
    setStreaming(true)
    try {
      let acc = ''
      for await (const chunk of llm.stream(
        [
          ...messages,
          {
            role: 'user',
            content:
              'The interview is over. Write the post-interview scorecard now following the system prompt.',
          },
        ],
        scoringSystem,
      )) {
        acc += chunk
        setScoreReport(acc)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setStreaming(false)
    }
  }

  if (!started) {
    return (
      <div className="mx-auto max-w-2xl py-12 text-center">
        <p className="mb-3 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-accent">
          <Timer size={14} /> 45 minutes
        </p>
        <h1 className="text-3xl font-bold">{q.title}</h1>
        <p className="mx-auto mt-4 max-w-xl text-muted">{q.prompt}</p>
        <p className="mt-6 text-sm text-muted">
          You'll be interviewed by a senior staff engineer. When you're ready to begin, click start. The clock
          runs continuously until you end the interview or time expires.
        </p>
        <button type="button" onClick={begin} className="btn-primary mt-8">
          Start the mock
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-10rem)] max-w-3xl flex-col">
      <header className="mb-3 flex items-center justify-between">
        <h1 className="text-lg font-semibold">{q.title}</h1>
        <div className="flex items-center gap-3">
          <span className={`font-mono text-sm ${remaining < 5 * 60 * 1000 ? 'text-bad' : 'text-muted'}`}>
            <Timer size={14} className="mr-1 inline" />
            {formatTime(remaining)}
          </span>
          {!ended && (
            <button type="button" onClick={askForHint} className="btn !text-xs" disabled={streaming}>
              <HelpCircle size={14} /> Hint
            </button>
          )}
          {!ended ? (
            <button type="button" onClick={endInterview} className="btn !text-xs" disabled={streaming}>
              <Square size={14} /> End & score
            </button>
          ) : (
            <span className="chip text-bad">Ended</span>
          )}
        </div>
      </header>

      {!ended ? (
        <>
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto rounded-xl border border-border bg-surface p-5"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={`whitespace-pre-wrap rounded-lg px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-auto max-w-[80%] bg-accentSoft text-text'
                    : 'mr-auto max-w-[90%] bg-bg/60'
                }`}
              >
                {i === 0 && m.role === 'user' ? (
                  <span className="text-muted italic">(interview begins)</span>
                ) : (
                  m.content || (streaming ? <span className="text-muted">…</span> : null)
                )}
              </div>
            ))}
          </div>
          {error && <p className="mt-2 text-sm text-bad">{error}</p>}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void send()
            }}
            className="mt-3 flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={streaming}
              placeholder="Your answer…"
              className="flex-1 rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <button type="submit" disabled={streaming || !input.trim()} className="btn-primary">
              <Send size={16} /> Send
            </button>
          </form>
        </>
      ) : (
        <div className="flex-1 overflow-y-auto rounded-xl border border-border bg-surface p-5">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent">Scorecard</h2>
          {scoreReport ? (
            <div className="whitespace-pre-wrap text-sm leading-relaxed">{scoreReport}</div>
          ) : (
            <p className="text-muted">
              {streaming ? 'Writing scorecard…' : 'Starting scoring in a moment.'}
            </p>
          )}
          {error && <p className="mt-3 text-sm text-bad">{error}</p>}
          <div className="mt-6 flex gap-2">
            <Link to="/mock" className="btn">
              <ArrowLeft size={16} /> Back to mocks
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
