import { Pause, Play, RotateCcw, Timer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { INTERVIEW_MINUTES, MINUTE, usedMs, type Clock } from '../../evaluate/clock.ts'
import { DESIGN_SECTIONS } from '../../evaluate/designSections.ts'

function sectionAt(ms: number): { title: string; left: number } | undefined {
  let end = 0
  for (const s of DESIGN_SECTIONS) {
    end += s.minutes * MINUTE
    if (ms < end) return { title: s.title, left: end - ms }
  }
  return undefined
}

function format(ms: number): string {
  const seconds = Math.ceil(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/** Optional 45-minute clock. It never locks the answer; running over is worth knowing. */
export function InterviewClock({
  clock,
  onChange,
}: {
  clock: Clock | undefined
  onChange: (clock: Clock | undefined) => void
}) {
  const [now, setNow] = useState(() => Date.now())
  const running = clock?.startedAt !== undefined
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [running])

  const start = () => {
    const at = Date.now()
    setNow(at)
    onChange({ spent: clock?.spent ?? 0, startedAt: at })
  }

  if (!clock) {
    return (
      <div className="card mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-prose text-sm text-muted">
          Real interviews give you about {INTERVIEW_MINUTES} minutes. Start the clock to practise
          pacing, or take as long as you like.
        </p>
        <button type="button" className="btn" onClick={start}>
          <Timer size={16} /> Start the {INTERVIEW_MINUTES}-minute clock
        </button>
      </div>
    )
  }

  const used = usedMs(clock, now)
  const left = INTERVIEW_MINUTES * MINUTE - used
  const section = sectionAt(used)

  return (
    <div className="sticky top-[7.5rem] z-10 mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl border border-border bg-surface px-5 py-3 shadow-lg">
      <p className="flex min-w-36 flex-1 flex-col sm:flex-row sm:items-baseline sm:gap-3">
        <span className={`text-2xl font-semibold tabular-nums ${left < 0 ? 'text-bad' : ''}`}>
          {left >= 0 ? format(left) : `${format(-left)} over`}
        </span>
        <span className="text-sm text-muted">
          {!running
            ? 'Paused'
            : section
              ? `${section.title}, ${Math.ceil(section.left / MINUTE)} min left for this part`
              : 'Time is up. Finish your thought, then mark it.'}
        </span>
      </p>
      <span className="flex gap-2">
        {running ? (
          <button
            type="button"
            className="btn !py-1.5"
            onClick={() => onChange({ spent: usedMs(clock, Date.now()) })}
          >
            <Pause size={14} /> Pause
          </button>
        ) : (
          <>
            <button type="button" className="btn !py-1.5" onClick={start}>
              <Play size={14} /> Resume
            </button>
            <button type="button" className="btn !py-1.5" onClick={() => onChange(undefined)}>
              <RotateCcw size={14} /> Reset
            </button>
          </>
        )}
      </span>
      <p role="status" className="sr-only">
        {running && (section ? `Now: ${section.title}` : 'Time is up')}
      </p>
    </div>
  )
}
