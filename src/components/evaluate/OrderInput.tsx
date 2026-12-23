import { ArrowDown, ArrowUp } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'

/** A list put in order with up and down buttons, so it works by keyboard and touch. */
export function OrderInput({
  options,
  order,
  onChange,
}: {
  options: string[]
  order: number[]
  onChange: (order: number[]) => void
}) {
  const [moved, setMoved] = useState<{ option: number; step: -1 | 1 }>()
  const list = useRef<HTMLOListElement>(null)

  // Moving a row takes its button out of the page for a moment, which drops focus.
  useLayoutEffect(() => {
    if (!moved) return
    list.current
      ?.querySelector<HTMLButtonElement>(`[data-move="${moved.option}:${moved.step}"]`)
      ?.focus()
  }, [moved, order])

  const move = (from: number, step: -1 | 1) => {
    const to = from + step
    if (to < 0 || to >= order.length) return
    const next = [...order]
    ;[next[from], next[to]] = [next[to]!, next[from]!]
    setMoved({ option: order[from]!, step })
    onChange(next)
  }

  return (
    <div className="mt-6">
      <p className="mb-3 text-sm text-muted">
        Use the arrows to put these in order, first step at the top.
      </p>
      <ol ref={list} className="space-y-2">
        {order.map((i, position) => (
          <li
            key={i}
            className="flex items-center gap-3 rounded-lg border border-border bg-surface py-2 pl-4 pr-2"
          >
            <span className="w-5 shrink-0 text-muted">{position + 1}.</span>
            <span className="flex-1">{options[i]}</span>
            {([-1, 1] as const).map((step) => {
              const atEnd = step === -1 ? position === 0 : position === order.length - 1
              const Icon = step === -1 ? ArrowUp : ArrowDown
              return (
                <button
                  key={step}
                  type="button"
                  data-move={`${i}:${step}`}
                  aria-disabled={atEnd}
                  aria-label={`Move ${step === -1 ? 'up' : 'down'}: ${options[i]}`}
                  onClick={() => move(position, step)}
                  className={`rounded-lg border border-border p-2.5 ${
                    atEnd ? 'opacity-30' : 'hover:border-accent'
                  }`}
                >
                  <Icon size={16} />
                </button>
              )
            })}
          </li>
        ))}
      </ol>
      <p role="status" className="sr-only">
        {moved &&
          `${options[moved.option]} is now number ${order.indexOf(moved.option) + 1} of ${order.length}`}
      </p>
    </div>
  )
}
