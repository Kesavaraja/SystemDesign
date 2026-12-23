import { useMemo, useState, type PointerEvent } from 'react'
import { AREAS } from '../../evaluate/areas.ts'
import {
  GAP_BELOW,
  progressByDay,
  STRONG_AT,
  type EvaluationData,
  type ProgressPoint,
} from '../../evaluate/engine.ts'
import { exercises } from '../../evaluate/store.ts'
import { formatDay } from '../../lib/date'

interface Point {
  at: number
  score: number
}

export function ProgressCharts({ data }: { data: EvaluationData }) {
  const points = useMemo(() => progressByDay(data, exercises), [data])
  if (points.length === 0) return null
  if (points.length === 1) {
    return (
      <p className="mt-3 max-w-prose text-sm text-muted">
        Your first results are from {formatDay(points[0]!.at)}. Charts appear here once you have
        results on two different days.
      </p>
    )
  }
  const from = points[0]!.at
  const to = points.at(-1)!.at
  const areas = AREAS.map((a) => ({
    ...a,
    points: points.flatMap((p): Point[] => {
      const score = p.areas[a.id]
      return score === undefined ? [] : [{ at: p.at, score }]
    }),
  })).filter((a) => a.points.length > 0)

  return (
    <>
      <p className="mt-2 max-w-prose text-sm text-muted">
        Scores at the end of each day you did something. The dashed lines mark strong (
        {STRONG_AT}%) and weak (under {GAP_BELOW}%). A score can drop when a harder question finds
        a new gap.
      </p>
      <Chart
        title="Average of all tested areas"
        points={points.map((p) => ({ at: p.at, score: p.overall }))}
        from={from}
        to={to}
        tall
      />
      <div className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2">
        {areas.map((a) => (
          <Chart key={a.id} title={a.title} points={a.points} from={from} to={to} />
        ))}
      </div>
      <details className="mt-8">
        <summary className="cursor-pointer text-sm text-accent">Show the numbers</summary>
        <ProgressTable points={points} />
      </details>
    </>
  )
}

/** Percent across the plot. All charts share one time axis, so they can be compared. */
const place = (at: number, from: number, to: number) => ((at - from) / (to - from)) * 100

function Chart({
  title,
  points,
  from,
  to,
  tall = false,
}: {
  title: string
  points: Point[]
  from: number
  to: number
  tall?: boolean
}) {
  const [active, setActive] = useState<Point | null>(null)
  const last = points.at(-1)!
  const shown = active ?? last
  const x = (p: Point) => place(p.at, from, to)

  const track = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const at = ((e.clientX - box.left) / box.width) * 100
    setActive(points.reduce((a, b) => (Math.abs(x(b) - at) < Math.abs(x(a) - at) ? b : a)))
  }

  return (
    <figure className={tall ? 'mt-6' : ''}>
      <figcaption className="flex items-baseline justify-between gap-4">
        <span className={tall ? 'font-medium' : 'text-sm font-medium'}>{title}</span>
        <span className="shrink-0 text-sm">
          <span className="font-semibold">{shown.score}%</span>{' '}
          <span className="text-muted">{active ? formatDay(shown.at) : 'now'}</span>
        </span>
      </figcaption>
      <div
        className={`relative mx-1 mt-3 ${tall ? 'h-44' : 'h-24'}`}
        onPointerMove={track}
        onPointerDown={track}
        onPointerLeave={() => setActive(null)}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
          role="img"
          aria-label={`${title}: from ${points[0]!.score}% to ${last.score}%`}
        >
          {[0, 100].map((y) => (
            <line
              key={y}
              x1="0"
              x2="100"
              y1={y}
              y2={y}
              className="stroke-border"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {[STRONG_AT, GAP_BELOW].map((y) => (
            <line
              key={y}
              x1="0"
              x2="100"
              y1={100 - y}
              y2={100 - y}
              className="stroke-border"
              strokeWidth="1"
              strokeDasharray="3 4"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {active && (
            <line
              x1={x(active)}
              x2={x(active)}
              y1="0"
              y2="100"
              className="stroke-muted"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          )}
          <polyline
            points={points.map((p) => `${x(p)},${100 - p.score}`).join(' ')}
            className="fill-none stroke-accent"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          aria-hidden
          className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-2 ring-bg"
          style={{ left: `${x(shown)}%`, top: `${100 - shown.score}%` }}
        />
      </div>
      {tall && (
        <div className="mt-2 flex justify-between text-xs text-muted">
          <span>{formatDay(from)}</span>
          <span>{formatDay(to)}</span>
        </div>
      )}
    </figure>
  )
}

function ProgressTable({ points }: { points: ProgressPoint[] }) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="text-sm">
        <thead>
          <tr className="text-left text-muted">
            <th className="py-2 pr-6 font-medium">Area</th>
            {points.map((p) => (
              <th key={p.at} className="whitespace-nowrap py-2 pr-6 text-right font-medium">
                {formatDay(p.at)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[{ id: null, title: 'Average' }, ...AREAS].map((a) => (
            <tr key={a.title} className="border-t border-border/60">
              <th className="whitespace-nowrap py-2 pr-6 text-left font-normal">{a.title}</th>
              {points.map((p) => {
                const score = a.id === null ? p.overall : p.areas[a.id]
                return (
                  <td key={p.at} className="py-2 pr-6 text-right tabular-nums">
                    {score === undefined ? <span className="text-muted">–</span> : `${score}%`}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
