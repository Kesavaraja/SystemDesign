import { DIFFICULTIES, type Difficulty } from '../types'

export type DifficultyFilterValue = Difficulty | 'All'

const OPTIONS: DifficultyFilterValue[] = ['All', ...DIFFICULTIES]

export function DifficultyFilter({
  value,
  onChange,
  counts,
}: {
  value: DifficultyFilterValue
  onChange: (v: DifficultyFilterValue) => void
  counts?: Partial<Record<DifficultyFilterValue, number>>
}) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-border/60 p-0.5 text-xs">
      {OPTIONS.map((opt) => {
        const active = opt === value
        const count = counts?.[opt]
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`rounded-md px-2.5 py-1 transition ${
              active
                ? 'bg-accent/15 text-accent'
                : 'text-muted hover:text-foreground'
            }`}
          >
            {opt}
            {typeof count === 'number' && (
              <span className={`ml-1 text-[10px] ${active ? 'text-accent/70' : 'text-muted/50'}`}>
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
