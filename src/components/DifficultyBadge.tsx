import type { Difficulty } from '../types'

const STYLES: Record<Difficulty, string> = {
  Beginner: 'border-emerald-500/30 text-emerald-500/90',
  Intermediate: 'border-amber-500/30 text-amber-500/90',
  Expert: 'border-rose-500/30 text-rose-500/90',
}

export function DifficultyBadge({
  difficulty,
  size = 'md',
}: {
  difficulty?: Difficulty
  size?: 'sm' | 'md'
}) {
  if (!difficulty) return null
  const sz =
    size === 'sm'
      ? 'text-[10px] px-1.5 py-0.5'
      : 'text-[11px] px-2 py-0.5'
  return (
    <span
      className={`inline-flex items-center rounded-full border uppercase tracking-wider ${sz} ${STYLES[difficulty]}`}
      aria-label={`Difficulty: ${difficulty}`}
    >
      {difficulty}
    </span>
  )
}
