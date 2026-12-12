import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { resolveNextLevelRef } from '../content'

export function NextLevelLinks({ refs }: { refs: string[] }) {
  const resolved = refs.map((r) => resolveNextLevelRef(r)).filter((t) => t !== undefined)
  if (resolved.length === 0) return null
  return (
    <div className="not-prose my-6 grid gap-3 sm:grid-cols-2">
      {resolved.map((t) => (
        <Link
          key={t.slug}
          to={`/topic/${t.slug}`}
          className="group flex items-center justify-between rounded-xl border border-border bg-surface p-4 transition hover:border-accent"
        >
          <div>
            <div className="text-xs uppercase tracking-wider text-muted">{t.level}</div>
            <div className="mt-1 font-semibold text-text group-hover:text-accent">{t.title}</div>
            {t.summary && <div className="mt-1 text-sm text-muted">{t.summary}</div>}
          </div>
          <ArrowRight size={18} className="text-muted group-hover:text-accent" />
        </Link>
      ))}
    </div>
  )
}
