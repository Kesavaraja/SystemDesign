import { Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { llm } from '../llm/client'
import type { ChatMessage } from '../types'
import { topics } from '../content'

const TUTOR_SYSTEM = `You are an expert system-design tutor for interview prep. The learner is working through a curriculum that spans System Design (SD), High-Level Design (HLD), and Low-Level Design (LLD). For every pattern you discuss:
- Explain tradeoffs honestly with concrete pros and cons.
- Anchor claims in real production examples when possible.
- When a high-level choice has low-level consequences, make them explicit ("this means at the LLD level you'll need…").
- Keep answers tight. Favor bulleted lists for comparisons, prose for reasoning. Avoid fluff.

The curriculum's current topics are: ${topics.map((t) => `${t.level}:${t.slug}`).join(', ')}. Reference them by slug when helpful.`

export function TutorChat({ topicContext }: { topicContext?: string } = {}) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    const text = input.trim()
    if (!text || streaming) return
    setError(null)
    const next: ChatMessage[] = [...messages, { role: 'user', content: text }]
    setMessages(next)
    setInput('')
    setStreaming(true)
    const assistantIdx = next.length
    setMessages([...next, { role: 'assistant', content: '' }])

    try {
      const system = topicContext ? `${TUTOR_SYSTEM}\n\nContext for this question:\n${topicContext}` : TUTOR_SYSTEM
      let acc = ''
      for await (const chunk of llm.stream(next, system)) {
        acc += chunk
        setMessages((prev) => {
          const copy = [...prev]
          copy[assistantIdx] = { role: 'assistant', content: acc }
          return copy
        })
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setError(msg)
      setMessages((prev) => prev.slice(0, -1))
    } finally {
      setStreaming(false)
    }
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-border bg-surface">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5">
        {messages.length === 0 && (
          <div className="mx-auto mt-10 max-w-md text-center text-sm text-muted">
            Try: <em>"Compare SQL vs NoSQL for a notification service"</em>, or{' '}
            <em>"Explain the outbox pattern and when I'd skip it."</em>
          </div>
        )}
        <div className="space-y-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`whitespace-pre-wrap rounded-lg px-4 py-3 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'ml-auto max-w-[80%] bg-accentSoft text-text'
                  : 'mr-auto max-w-[90%] bg-bg/60'
              }`}
            >
              {m.content || (streaming ? <span className="text-muted">…</span> : null)}
            </div>
          ))}
        </div>
      </div>
      {error && (
        <div className="border-t border-border bg-bad/10 px-5 py-2 text-sm text-bad">
          {error}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void send()
        }}
        className="flex items-center gap-2 border-t border-border p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={streaming}
          placeholder="Ask the tutor…"
          className="flex-1 rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <button type="submit" disabled={streaming || !input.trim()} className="btn-primary">
          <Send size={16} /> Send
        </button>
      </form>
    </div>
  )
}
