import { Check, Eye, RefreshCw, Repeat, Shuffle, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DifficultyBadge } from '../components/DifficultyBadge'
import { DifficultyFilter, type DifficultyFilterValue } from '../components/DifficultyFilter'
import { flashcardsBySource, type Flashcard } from '../flash/extract'
import { dueNow, rate, reset, stats } from '../flash/queue'

type SourceFilter = 'all' | 'topic' | 'journey'

const FILTERS: { value: SourceFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'topic', label: 'Curriculum' },
  { value: 'journey', label: 'Journey moments' },
]

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function CardBody({ card, onRate }: { card: Flashcard; onRate: (correct: boolean) => void }) {
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    setRevealed(false)
  }, [card.id])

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
  const [source, setSource] = useState<SourceFilter>('all')
  const [difficulty, setDifficulty] = useState<DifficultyFilterValue>('All')
  const sourceDeck = useMemo(() => flashcardsBySource(source), [source])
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
          each one. Rate yourself honestly; Leitner spacing moves wins out further and misses closer.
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
          <p className="text-muted">No cards due. Reshuffle or come back later.</p>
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
