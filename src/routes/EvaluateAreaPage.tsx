import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { EvidenceList } from '../components/evaluate/EvidenceList'
import {
  BackToReport,
  LessonStatusLabel,
  SaveWarning,
  ScoreBar,
  StatusLabel,
  StudyLink,
} from '../components/evaluate/parts'
import { getArea, isAreaId } from '../evaluate/areas.ts'
import { buildProfile, lessonStatuses, nextDue, studyFor } from '../evaluate/engine.ts'
import { exercises, startPractice, useEvaluation } from '../evaluate/store.ts'
import { formatDay } from '../lib/date'
import { useVisitedSet } from '../progress/visited'

export function EvaluateAreaPage() {
  const { area: param } = useParams<{ area: string }>()
  const navigate = useNavigate()
  const data = useEvaluation()
  const { visited } = useVisitedSet()
  const [now] = useState(() => Date.now())
  const profile = useMemo(() => buildProfile(data, exercises), [data])

  if (!isAreaId(param)) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4 text-muted">There is no skill area at this address.</p>
        <BackToReport />
      </div>
    )
  }

  const area = getArea(param)
  const result = profile.find((r) => r.area === param)!
  const strengths = result.evidence.filter((e) => e.outcome === 'right')
  const gaps = result.evidence.filter((e) => e.outcome !== 'right')
  const recommended = gaps.length ? studyFor(result, 4) : []
  const others = area.topics.filter(
    (t) => !recommended.some((r) => r.kind === 'topic' && r.slug === t),
  )
  const due = nextDue({ areas: [param] }, data.answers) ?? 0
  const isDue = due <= now
  const lessonStatus = lessonStatuses(profile.flatMap((r) => r.evidence))

  return (
    <div className="mx-auto max-w-3xl">
      <SaveWarning />
      <BackToReport />
      <h1 className="mt-6 text-3xl font-bold">{area.title}</h1>
      <p className="mt-2 max-w-prose text-muted">{area.blurb}</p>

      <div className="mt-8 flex items-center gap-4">
        {result.score !== null && <span className="text-3xl font-semibold">{result.score}%</span>}
        <StatusLabel status={result.status} />
        {result.score !== null && result.early && (
          <span className="text-sm text-muted">Early read</span>
        )}
      </div>
      <div className="mt-3">
        <ScoreBar result={result} />
      </div>

      <div className="mt-6">
        {isDue ? (
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              const id = startPractice([param])
              if (id) navigate(`/evaluate/session/${id}`)
            }}
          >
            Practise this area
          </button>
        ) : (
          <p className="text-sm text-muted">
            You have answered every question here for now. The next one returns on{' '}
            {formatDay(due)}. To keep going today, study below or <Link to="/evaluate/design">try a full design</Link>.
          </p>
        )}
      </div>

      {gaps.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold">Weak spots</h2>
          <div className="card">
            <EvidenceList items={gaps} showStudy={false} />
          </div>
        </section>
      )}
      {strengths.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold">Strengths</h2>
          <div className="card">
            <EvidenceList items={strengths} showStudy={false} />
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="mb-4 text-xl font-semibold">Lessons</h2>
        {recommended.length > 0 && (
          <>
            <h3 className="mb-3 text-sm font-medium">Read first, based on what you missed</h3>
            <ul className="mb-8 space-y-2.5">
              {recommended.map((r) => (
                <li key={r.kind + r.slug}>
                  <StudyLink item={r} />
                </li>
              ))}
            </ul>
          </>
        )}
        {others.length > 0 && (
          <>
            {recommended.length > 0 && (
              <h3 className="mb-3 text-sm font-medium">Everything else in this area</h3>
            )}
            <ul className="space-y-2.5">
              {others.map((slug) => (
                <li key={slug} className="flex items-start justify-between gap-4">
                  <StudyLink item={{ kind: 'topic', slug }} />
                  <span className="flex shrink-0 gap-4">
                    {visited.has(slug) && <span className="text-sm text-muted">Read</span>}
                    <LessonStatusLabel status={lessonStatus.get(slug)} />
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  )
}
