import { Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Opinion } from '../../evaluate/opinion.ts'
import { getActiveProvider, getApiKey, PROVIDERS } from '../../llm/keys'
import type { DesignToReview } from '../../llm/reviewDesign'

const MARK_LABEL = { covered: 'Covered', partly: 'Partly', missed: 'Missed' }

/** Shown only to people who have added an API key. It never changes a mark or a score. */
export function AiOpinion({
  design,
  opinion,
  onOpinion,
}: {
  design: DesignToReview
  opinion: Opinion | undefined
  onOpinion: (opinion: Opinion) => void
}) {
  const [state, setState] = useState<'idle' | 'asking'>('idle')
  const [error, setError] = useState('')
  // A reply that arrives after leaving the marking step belongs to an old answer.
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const provider = getActiveProvider()
  if (!getApiKey(provider)) return null
  const company = PROVIDERS[provider].label

  const ask = async () => {
    setState('asking')
    setError('')
    try {
      const { reviewDesign } = await import('../../llm/reviewDesign')
      const reply = await reviewDesign(design)
      if (mounted.current) onOpinion(reply)
    } catch (e) {
      if (mounted.current) setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      if (mounted.current) setState('idle')
    }
  }

  return (
    <div className="mb-4 rounded-lg border border-border px-4 py-3 text-sm">
      {opinion ? (
        <p>
          The AI’s view is shown under each item. It can be wrong, and it does not change your marks
          or your score.
        </p>
      ) : (
        <>
          <p>
            Mark it yourself first, then compare with an AI if you like. This sends the question,
            the rubric and your answer to {company}, using your API key.
          </p>
          <button
            type="button"
            className="btn mt-3 disabled:opacity-40"
            disabled={state === 'asking'}
            onClick={ask}
          >
            <Sparkles size={16} />{' '}
            {state === 'asking' ? 'Reading your answer…' : 'Get a second opinion'}
          </button>
        </>
      )}
      <p role="alert" className={error ? 'mt-3 text-bad' : 'sr-only'}>
        {error}
      </p>
    </div>
  )
}

export function OpinionNote({ item }: { item: Opinion[number] }) {
  return (
    <div className="mt-4 border-t border-border/60 pt-3 text-sm">
      <p>
        <span className="text-muted">AI’s view:</span>{' '}
        <span className="font-medium">{MARK_LABEL[item.mark]}</span>. {item.reason}
      </p>
      {item.quote && <p className="mt-1 text-muted">“{item.quote}”</p>}
    </div>
  )
}
