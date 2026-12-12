import { pdf } from '@react-pdf/renderer'
import { BookOpen, Download, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Book } from '../book/Book'
import { interviewQuestions, topics } from '../content'
import { DIFFICULTIES } from '../types'

export function BookPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const download = async () => {
    setError(null)
    setLoading(true)
    try {
      const blob = await pdf(<Book />).toBlob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'design-ladder-book.pdf'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }

  const sections = useMemo(() => {
    const order = ['SD', 'HLD', 'LLD']
    return DIFFICULTIES.map((d, idx) => ({
      label: `Part ${['I', 'II', 'III'][idx]} — ${d}`,
      items: [...topics]
        .filter((t) => (t.difficulty ?? 'Intermediate') === d)
        .sort((a, b) => {
          const la = order.indexOf(a.level)
          const lb = order.indexOf(b.level)
          return la - lb || a.title.localeCompare(b.title)
        }),
    }))
  }, [])

  return (
    <div className="mx-auto max-w-4xl py-4">
      <header className="mb-10 text-center">
        <p className="mb-3 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-accent">
          <BookOpen size={14} /> The takeaway
        </p>
        <h1 className="text-4xl font-bold">Design Ladder — The Book</h1>
        <p className="mx-auto mt-3 max-w-xl text-muted">
          The whole curriculum, compiled into one polished PDF. Cover, table of contents, every chapter with
          pros, cons, and real-world anchors, plus the interview appendix and a flat index for revision.
        </p>
        <div className="mt-6">
          <button type="button" className="btn-primary" onClick={() => void download()} disabled={loading}>
            <Download size={16} /> {loading ? 'Building your book…' : 'Download the Book (PDF)'}
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-bad">{error}</p>}
        <p className="mt-3 text-xs text-muted">
          Generated in your browser. Nothing is uploaded, nothing is tracked.
        </p>
      </header>

      <section className="card">
        <h2 className="mb-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-muted">
          <Sparkles size={14} /> What's inside
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs uppercase tracking-wider text-muted">Cover · TOC</p>
            <p className="text-sm">Generated date, chapter outline, auto-paginated.</p>
          </div>
          {sections.map((s) => (
            <div key={s.label}>
              <p className="mb-2 text-xs uppercase tracking-wider text-muted">{s.label}</p>
              <ul className="space-y-1 text-sm">
                {s.items.map((t) => (
                  <li key={t.slug}>· {t.title}</li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="mb-2 text-xs uppercase tracking-wider text-muted">Appendix A — Interview bank</p>
            <ul className="space-y-1 text-sm">
              {interviewQuestions.map((q) => (
                <li key={q.slug}>· {q.title}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-xs uppercase tracking-wider text-muted">Appendix B — Pros/Cons index</p>
            <p className="text-sm text-muted">Every tradeoff, flat, for revision the night before.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
