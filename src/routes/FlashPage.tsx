import { Check, Eye, RefreshCw, Repeat, Shuffle, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DifficultyBadge } from '../components/DifficultyBadge'
import { DifficultyFilter, type DifficultyFilterValue } from '../components/DifficultyFilter'
import { useEvaluation } from '../evaluate/store.ts'
import { flashcardsBySource, type Flashcard } from '../flash/extract'
import { mistakeCards, type MistakeFlashcard } from '../flash/mistakes'
import { dueNow, rate, reset, stats } from '../flash/queue'

type SourceFilter = 'all' | 'topic' | 'journey' | 'mistake'

const FILTERS: { value: SourceFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'topic', label: 'Curriculum' },
  { value: 'journey', label: 'Journey moments' },
  { value: 'mistake', label: 'My mistakes' },
]

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function MistakeBody({
  card,
  revealed,
  onReveal,
  onRate,
}: {
  card: MistakeFlashcard
  revealed: boolean
  onReveal: () => void
  onRate: (correct: boolean) => void
}) {
  const Answer = card.ordered ? 'ol' : 'ul'
  return (
    <>
      <div className="flex items-center gap-2 text-xs text-muted">
        <span className="chip text-accent">You missed this</span>
        <Link to={`/topic/${card.topicSlug}`} className="hover:text-accent">
          {card.topicTitle}
        </Link>
      </div>
      <h2 className="text-xl font-semibold leading-snug">{card.prompt}</h2>
      {card.designs && (
        <div className="grid gap-4 text-sm sm:grid-cols-2">
          {card.designs.map((d) => (
            <div key={d.title} className="rounded-lg border border-border p-4">
              <p className="font-semibold">{d.title}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {d.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {!revealed ? (
        <>
          {card.options.length > 0 && (
            <ul className="list-disc space-y-2 pl-5 text-muted">
              {card.options.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          )}
          <div className="py-6 text-center">
            <button type="button" className="btn-primary" onClick={onReveal}>
              <Eye size={16} /> Reveal
            </button>
          </div>
        </>
      ) : (
        <div className="space-y-5">
          <Answer
            className={`space-y-1 font-medium ${
              card.ordered ? 'list-decimal pl-5' : card.answer.length > 1 ? 'list-disc pl-5' : ''
            }`}
          >
            {card.answer.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </Answer>
          <p className="leading-relaxed">{card.explain}</p>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => onRate(false)}
              className="btn flex-1 justify-center text-bad hover:border-bad"
            >
              <X size={16} /> Didn't know
            </button>
            <button
              type="button"
              onClick={() => onRate(true)}
              className="btn-primary flex-1 justify-center"
            >
              <Check size={16} /> Got it
            </button>
          </div>
        </div>
      )}
    </>
  )
}

function CardBody({ card, onRate }: { card: Flashcard; onRate: (correct: boolean) => void }) {
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    setRevealed(false)
  }, [card.id])

  if (card.kind === 'mistake') {
    return (
      <MistakeBody
        card={card}
        revealed={revealed}
        onReveal={() => setRevealed(true)}
        onRate={onRate}
      />
    )
  }

  if (card.kind === 'topic') {
    return (
      <>
        <div className="flex items-center justify-between text-xs text-muted">
          <span className="flex flex-wrap items-center gap-2">
            <span className="chip text-accent">{card.level}</span>
            <DifficultyBadge difficulty={card.difficulty} size="sm" />
            <Link to={`/topic/${card.topicSlug}`} className="hover:text-accent">
              {card.topicTitle}
            </Link>
          </span>
        </div>

        <h2 className="text-2xl font-semibold leading-snug">{card.prompt}</h2>

        {!revealed ? (
          <div className="py-10 text-center">
            <p className="mb-6 text-muted">Think it through, then reveal.</p>
            <button type="button" className="btn-primary" onClick={() => setRevealed(true)}>
              <Eye size={16} /> Reveal
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <ul className="space-y-2">
              {card.items.map((item, i) => (
                <li key={i} className="flex gap-2 text-text">
                  <span
                    className={`mt-2 inline-block h-1 w-1 flex-shrink-0 rounded-full ${
                      card.side === 'pros' ? 'bg-good' : 'bg-bad'
                    }`}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            {card.realWorld && (
              <div className="border-t border-border pt-3 text-sm text-muted">
                <span className="chip mr-2">Real world</span>
                {card.realWorld}
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => onRate(false)}
                className="btn flex-1 justify-center text-bad hover:border-bad"
              >
                <X size={16} /> Didn't know
              </button>
              <button
                type="button"
                onClick={() => onRate(true)}
                className="btn-primary flex-1 justify-center"
              >
                <Check size={16} /> Got it
              </button>
            </div>
          </div>
        )}
      </>
    )
  }

  // Journey card
  return (
    <>
      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          <span className="chip mr-2 text-accent">
            {card.product} · Part {card.part}
          </span>
          <Link
            to={`/journey/${card.journeySlug}/${card.partSlug}`}
            className="hover:text-accent"
          >
            {card.partTitle}
          </Link>
        </span>
      </div>

      <h2 className="text-xl font-semibold leading-snug italic text-text">
        "{card.prompt}"
      </h2>
      <p className="text-sm text-muted">
        Which patterns would you reach for?
      </p>

      {!revealed ? (
        <div className="py-10 text-center">
          <p className="mb-6 text-muted">Think it through, then reveal.</p>
          <button type="button" className="btn-primary" onClick={() => setRevealed(true)}>
            <Eye size={16} /> Reveal
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-xs uppercase tracking-widest text-muted/70">Patterns in play</p>
            <ul className="flex flex-wrap gap-2">
              {card.topics.length === 0 ? (
                <li className="text-sm text-muted">—</li>
              ) : (
                card.topics.map((t) => (
                  <li key={t.slug}>
                    <Link
                      to={`/topic/${t.slug}`}
                      className="chip hover:border-accent hover:text-accent"
                    >
                      {t.title}
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </div>
          <div className="border-t border-border pt-3 text-sm">
            <Link
              to={`/journey/${card.journeySlug}/${card.partSlug}`}
              className="text-accent hover:underline"
            >
              Read {card.product} · Part {card.part}: {card.partTitle} →
            </Link>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => onRate(false)}
              className="btn flex-1 justify-center text-bad hover:border-bad"
            >
              <X size={16} /> Didn't know
            </button>
            <button
              type="button"
              onClick={() => onRate(true)}
              className="btn-primary flex-1 justify-center"
            >
              <Check size={16} /> Got it
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export function FlashPage() {
  const [params] = useSearchParams()
  const [source, setSource] = useState<SourceFilter>(
    params.get('source') === 'mistake' ? 'mistake' : 'all',
  )
  const evaluation = useEvaluation()
  const [difficulty, setDifficulty] = useState<DifficultyFilterValue>('All')
  const sourceDeck = useMemo(() => {
    if (source === 'topic' || source === 'journey') return flashcardsBySource(source)
    const mistakes = mistakeCards(evaluation)
    return source === 'mistake' ? mistakes : [...mistakes, ...flashcardsBySource('all')]
  }, [source, evaluation])
  const deck = useMemo(() => {
    if (difficulty === 'All') return sourceDeck
    return sourceDeck.filter((c) => c.kind === 'topic' && c.difficulty === difficulty)
  }, [sourceDeck, difficulty])
  const counts = useMemo(() => {
    const c: Partial<Record<DifficultyFilterValue, number>> = { All: sourceDeck.length }
    for (const card of sourceDeck) {
      if (card.kind !== 'topic' || !card.difficulty) continue
      c[card.difficulty] = (c[card.difficulty] ?? 0) + 1
    }
    return c
  }, [sourceDeck])
  const ids = useMemo(() => deck.map((c) => c.id), [deck])
  const [queue, setQueue] = useState<string[]>([])
  const [idx, setIdx] = useState(0)
  const [progress, setProgress] = useState(stats(ids))

  useEffect(() => {
    setQueue(shuffle(dueNow(ids)))
    setIdx(0)
    setProgress(stats(ids))
  }, [ids])

  const card: Flashcard | undefined = useMemo(() => {
    const id = queue[idx]
    return id ? deck.find((c) => c.id === id) : undefined
  }, [queue, idx, deck])

  const handle = (correct: boolean) => {
    if (!card) return
    rate(card.id, correct)
    setProgress(stats(ids))
    if (idx + 1 >= queue.length) {
      setQueue(shuffle(dueNow(ids)))
      setIdx(0)
    } else {
      setIdx(idx + 1)
    }
  }

  const reshuffle = () => {
    setQueue(shuffle(dueNow(ids)))
    setIdx(0)
  }

  const hardReset = () => {
    if (!confirm('Reset all flashcard progress on this device?')) return
    reset()
    setProgress(stats(ids))
    reshuffle()
  }

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-8">
        <p className="mb-2 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-accent">
          <Repeat size={14} /> Active recall
        </p>
        <h1 className="text-3xl font-bold">Flashcards</h1>
        <p className="mt-2 text-muted">
          Curriculum pros/cons as flip cards. Journey moments as mini-prompts — pick the patterns that fix
          each one. Questions you missed in your evaluation come back here too. Rate yourself honestly; Leitner spacing moves wins out further and misses closer.
          Nothing leaves your device.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted">
          <div className="inline-flex rounded-full border border-border/60 p-0.5">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setSource(f.value)}
                className={`rounded-full px-3 py-1 text-xs transition ${
                  source === f.value
                    ? 'bg-accent text-bg'
                    : 'text-muted hover:text-text'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <DifficultyFilter value={difficulty} onChange={setDifficulty} counts={counts} />
          <span className="chip">
            {progress.known}/{progress.total} mastered
          </span>
          <span className="chip">{progress.seen} seen</span>
          <span className="chip">{Math.max(0, queue.length - idx)} left in this round</span>
          <button type="button" onClick={reshuffle} className="btn !py-1 !text-xs">
            <Shuffle size={13} /> Reshuffle
          </button>
          <button type="button" onClick={hardReset} className="btn !py-1 !text-xs">
            <RefreshCw size={13} /> Reset
          </button>
        </div>
      </header>

      {!card ? (
        <div className="card py-16 text-center">
          <p className="text-muted">
            {source === 'mistake' && !sourceDeck.length
              ? 'No mistakes to review. Questions you miss in your evaluation appear here.'
              : 'No cards due. Reshuffle or come back later.'}
          </p>
        </div>
      ) : (
        <article className="card space-y-5">
          <div className="flex items-center justify-end text-xs text-muted">
            <span>
              {idx + 1} / {queue.length}
            </span>
          </div>
          <CardBody card={card} onRate={handle} />
        </article>
      )}
    </div>
  )
}
