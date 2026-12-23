import { Link } from 'react-router-dom'
import { BackToReport } from '../components/evaluate/parts'
import { interviewQuestions } from '../content'
import { designScore } from '../evaluate/engine.ts'
import { loadDraft, useEvaluation } from '../evaluate/store.ts'

export function EvaluateDesignIndex() {
  const { designs } = useEvaluation()
  return (
    <div className="mx-auto max-w-3xl">
      <BackToReport />
      <h1 className="mt-6 text-3xl font-bold">Full designs</h1>
      <p className="mt-2 max-w-prose text-muted">
        Write an answer the way you would explain it in an interview, then mark it against the
        rubric. Each rubric item counts towards the skill area it belongs to.
      </p>
      <ul className="mt-8 divide-y divide-border/60 rounded-xl border border-border bg-surface">
        {interviewQuestions
          .filter((q) => q.rubric?.length)
          .map((q) => {
            const last = designs.findLast((d) => d.slug === q.slug)
            return (
              <li key={q.slug}>
                <Link
                  to={`/evaluate/design/${q.slug}`}
                  className="flex items-start justify-between gap-6 px-5 py-4 text-text hover:bg-accentSoft/20 hover:no-underline"
                >
                  <span>
                    <span className="font-medium">{q.title}</span>
                    {q.summary && <span className="mt-1 block text-sm text-muted">{q.summary}</span>}
                  </span>
                  <span className="shrink-0 text-sm text-muted">
                    {loadDraft(q.slug) ? 'Draft' : last ? `${designScore(last.marks)}%` : 'Not tried'}
                  </span>
                </Link>
              </li>
            )
          })}
      </ul>
    </div>
  )
}
