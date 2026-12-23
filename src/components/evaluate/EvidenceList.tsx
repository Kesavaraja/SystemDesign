import type { Evidence } from '../../evaluate/engine.ts'
import { StudyLink } from './parts'

function sentence(label: string): string {
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function EvidenceList({ items, showStudy }: { items: Evidence[]; showStudy: boolean }) {
  return (
    <ul className="divide-y divide-border/60">
      {items.map((e) => (
        <li key={e.key} className="py-3 first:pt-0 last:pb-0">
          <p>{sentence(e.label)}</p>
          {e.outcome === 'misconception' && (
            <p className="mt-0.5 text-sm text-bad">You were confident but wrong, so start here.</p>
          )}
          {e.outcome === 'lucky' && (
            <p className="mt-0.5 text-sm text-muted">You got this right by guessing.</p>
          )}
          {e.outcome === 'partial' && <p className="mt-0.5 text-sm text-muted">Partly there.</p>}
          {showStudy && (e.topic || e.drill) && (
            <div className="mt-1.5">
              <StudyLink
                item={
                  e.drill ? { kind: 'drill', slug: e.drill } : { kind: 'topic', slug: e.topic! }
                }
              />
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
