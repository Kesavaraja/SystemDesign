import { Check, X } from 'lucide-react'
import type { ProsConsBlock } from '../types'

type Props = Omit<ProsConsBlock, 'topicSlug' | 'topicTitle'>

export function ProsCons({ pros, cons, realWorld }: Props) {
  return (
    <aside className="my-6 rounded-xl border border-border bg-surface p-5 not-prose">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-good">
            <Check size={14} /> Pros
          </h4>
          <ul className="space-y-1.5 text-sm">
            {pros.map((p) => (
              <li key={p} className="flex gap-2">
                <span className="mt-1.5 inline-block h-1 w-1 flex-shrink-0 rounded-full bg-good" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-bad">
            <X size={14} /> Cons
          </h4>
          <ul className="space-y-1.5 text-sm">
            {cons.map((c) => (
              <li key={c} className="flex gap-2">
                <span className="mt-1.5 inline-block h-1 w-1 flex-shrink-0 rounded-full bg-bad" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {realWorld && (
        <div className="mt-5 border-t border-border pt-4 text-sm">
          <span className="chip mr-2">Real world</span>
          <span className="text-muted">{realWorld}</span>
        </div>
      )}
    </aside>
  )
}
