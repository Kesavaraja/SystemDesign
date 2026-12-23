import { collectEvidence, type EvaluationData } from '../evaluate/engine.ts'
import { optionOrder, questionIn } from '../evaluate/questions.ts'
import { getTopic } from '../content'

export interface MistakeFlashcard {
  kind: 'mistake'
  id: string
  topicSlug: string
  topicTitle: string
  prompt: string
  designs?: { title: string; points: string[] }[]
  /** Shown on the front when the question makes no sense without them. */
  options: string[]
  answer: string[]
  ordered: boolean
  explain: string
}

/**
 * One card for each question whose latest answer was wrong. A card goes away
 * once the question is answered correctly in the evaluation.
 */
export function mistakeCards(data: EvaluationData): MistakeFlashcard[] {
  return collectEvidence({ ...data, designs: [] }, []).flatMap((e): MistakeFlashcard[] => {
    if (e.outcome === 'right' || e.outcome === 'lucky') return []
    const answer = data.answers.findLast((a) => a.questionId === e.key && a.at === e.at)
    const q = answer && questionIn(answer.sessionId, answer.questionId)
    if (!q) return []
    const base = {
      kind: 'mistake' as const,
      id: `mistake-${q.id}`,
      topicSlug: q.topic,
      topicTitle: getTopic(q.topic)?.title ?? q.topic,
      prompt: q.prompt,
      explain: q.explain,
      ordered: q.kind === 'order',
    }
    if (q.kind === 'numeric') {
      const [lo, hi] = q.accept.map((n) => Number(n.toPrecision(3)).toLocaleString())
      return [{ ...base, options: [], answer: [`${lo === hi ? lo : `${lo} to ${hi}`} ${q.unit}`] }]
    }
    return [
      {
        ...base,
        designs: q.kind === 'order' ? undefined : q.designs,
        options: optionOrder(q, answer.sessionId).map((i) => q.options[i]!),
        answer: q.kind === 'order' ? q.options : q.answer.map((i) => q.options[i]!),
      },
    ]
  })
}
