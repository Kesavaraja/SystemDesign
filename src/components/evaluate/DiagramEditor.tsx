import { ArrowRight, Plus, Trash2, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import {
  addNode,
  CANVAS,
  connect,
  moveNode,
  NODE_KINDS,
  removeNode,
  type Diagram,
  type DiagramNode,
} from '../../evaluate/diagram.ts'
import { DiagramView } from './DiagramView'

const STEP: Record<string, [number, number]> = {
  ArrowLeft: [-16, 0],
  ArrowRight: [16, 0],
  ArrowUp: [0, -16],
  ArrowDown: [0, 16],
}
const UNDO_LIMIT = 50

export function DiagramEditor({
  value,
  onChange,
}: {
  value: Diagram
  onChange: (d: Diagram) => void
}) {
  const [selected, setSelected] = useState<string | null>(null)
  const [arrowFrom, setArrowFrom] = useState<string | null>(null)
  const [past, setPast] = useState<Diagram[]>([])
  // Pointer events can arrive faster than renders, so dragging reads the latest value here.
  const latest = useRef(value)
  useEffect(() => {
    latest.current = value
  }, [value])

  const remember = () => {
    // Read it now: by the time React runs the updater, the change has been made.
    const before = latest.current
    setPast((p) => [...p.slice(1 - UNDO_LIMIT), before])
  }
  // Typing a name is one step to undo, not one per letter.
  const typing = useRef(false)
  const type = (next: Diagram) => {
    if (!typing.current) remember()
    typing.current = true
    change(next)
  }
  const change = (next: Diagram) => {
    latest.current = next
    onChange(next)
  }
  const step = (next: Diagram) => {
    if (next === latest.current) return
    remember()
    change(next)
  }

  const node = value.nodes.find((n) => n.id === selected)
  const edge = value.edges.find((e) => e.id === selected)
  const labelOf = (id: string) => value.nodes.find((n) => n.id === id)?.label

  const choose = (n: DiagramNode) => {
    if (arrowFrom && arrowFrom !== n.id) {
      step(connect(latest.current, arrowFrom, n.id, crypto.randomUUID()))
      setArrowFrom(null)
    }
    setSelected(n.id)
  }

  const onNodeDown = (n: DiagramNode, e: PointerEvent<SVGGElement>) => {
    if (arrowFrom) {
      choose(n)
      return
    }
    setSelected(n.id)
    const svg = e.currentTarget.ownerSVGElement!
    const scale = CANVAS.width / svg.getBoundingClientRect().width
    const start = { x: e.clientX, y: e.clientY }
    let dragging = false
    const move = (ev: globalThis.PointerEvent) => {
      const dx = (ev.clientX - start.x) * scale
      const dy = (ev.clientY - start.y) * scale
      if (!dragging) {
        if (Math.hypot(dx, dy) < 4) return
        dragging = true
        remember()
      }
      change(moveNode(latest.current, n.id, n.x + dx, n.y + dy))
    }
    const stop = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', stop)
      window.removeEventListener('pointercancel', stop)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
  }

  const onNodeKey = (n: DiagramNode, e: KeyboardEvent<SVGGElement>) => {
    const by = STEP[e.key]
    if (by) {
      step(moveNode(latest.current, n.id, n.x + by[0], n.y + by[1]))
    } else if (e.key === 'Enter' || e.key === ' ') {
      choose(n)
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      step(removeNode(latest.current, n.id))
    } else if (e.key === 'Escape') {
      setArrowFrom(null)
    } else return
    e.preventDefault()
  }

  const undo = () => {
    const previous = past.at(-1)
    if (!previous) return
    setPast(past.slice(0, -1))
    change(previous)
  }

  const small = 'rounded-lg border border-border px-2.5 py-1.5 text-sm hover:border-accent'
  const input = 'rounded-lg border border-border bg-bg px-3 py-1.5 outline-none focus:border-accent'

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {NODE_KINDS.map((k) => (
          <button
            key={k.kind}
            type="button"
            className={`${small} inline-flex items-center gap-1`}
            aria-label={`Add ${k.label}`}
            onClick={() => {
              const id = crypto.randomUUID()
              step(addNode(value, k.kind, id))
              setSelected(id)
            }}
          >
            <Plus size={14} /> {k.label}
          </button>
        ))}
        <button
          type="button"
          className={`${small} inline-flex items-center gap-1 disabled:opacity-40`}
          disabled={!past.length}
          onClick={undo}
        >
          <Undo2 size={14} /> Undo
        </button>
      </div>
      <DiagramView
        diagram={value}
        edit={{
          selected,
          onNodeDown,
          onNodeKey,
          onEdgeSelect: setSelected,
          onBackground: () => {
            setSelected(null)
            setArrowFrom(null)
          },
        }}
      />
      <div className="mt-3 flex min-h-10 flex-wrap items-center gap-3 text-sm" aria-live="polite">
        {arrowFrom ? (
          <>
            <span>Now choose the box that the arrow from {labelOf(arrowFrom)} points to.</span>
            <button type="button" className={small} onClick={() => setArrowFrom(null)}>
              Cancel
            </button>
          </>
        ) : node ? (
          <>
            <label className="flex items-center gap-2">
              Name
              <input
                value={node.label}
                maxLength={40}
                onFocus={() => (typing.current = false)}
                onChange={(e) =>
                  type({
                    ...value,
                    nodes: value.nodes.map((n) =>
                      n.id === node.id ? { ...n, label: e.target.value } : n,
                    ),
                  })
                }
                className={input}
              />
            </label>
            <button
              type="button"
              className={`${small} inline-flex items-center gap-1 disabled:opacity-40`}
              disabled={value.nodes.length < 2}
              onClick={() => setArrowFrom(node.id)}
            >
              <ArrowRight size={14} /> Draw an arrow from here
            </button>
            <button
              type="button"
              className={`${small} inline-flex items-center gap-1`}
              onClick={() => step(removeNode(value, node.id))}
            >
              <Trash2 size={14} /> Delete
            </button>
          </>
        ) : edge ? (
          <>
            <label className="flex items-center gap-2">
              Label for {labelOf(edge.from)} → {labelOf(edge.to)}
              <input
                value={edge.label}
                maxLength={40}
                placeholder="optional, e.g. writes"
                onFocus={() => (typing.current = false)}
                onChange={(e) =>
                  type({
                    ...value,
                    edges: value.edges.map((x) =>
                      x.id === edge.id ? { ...x, label: e.target.value } : x,
                    ),
                  })
                }
                className={input}
              />
            </label>
            <button
              type="button"
              className={`${small} inline-flex items-center gap-1`}
              onClick={() =>
                step({ ...value, edges: value.edges.filter((x) => x.id !== edge.id) })
              }
            >
              <Trash2 size={14} /> Delete
            </button>
          </>
        ) : (
          <span className="text-muted">
            {value.nodes.length
              ? 'Drag a box to move it. Select a box or an arrow to name, connect or delete it.'
              : 'Add a box to start.'}
          </span>
        )}
      </div>
    </div>
  )
}
