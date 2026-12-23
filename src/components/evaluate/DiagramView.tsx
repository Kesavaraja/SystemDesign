import type { KeyboardEvent, PointerEvent } from 'react'
import {
  borderPoint,
  CANVAS,
  describeDiagram,
  NODE,
  NODE_KINDS,
  type Diagram,
  type DiagramNode,
} from '../../evaluate/diagram.ts'

const KIND_LABEL = new Map(NODE_KINDS.map((k) => [k.kind, k.label]))

export interface DiagramHandlers {
  selected: string | null
  onNodeDown: (node: DiagramNode, e: PointerEvent<SVGGElement>) => void
  onNodeKey: (node: DiagramNode, e: KeyboardEvent<SVGGElement>) => void
  onEdgeSelect: (id: string) => void
  onBackground: () => void
}

/** The drawing itself. Read-only unless `edit` is given. */
export function DiagramView({ diagram, edit }: { diagram: Diagram; edit?: DiagramHandlers }) {
  const nodes = new Map(diagram.nodes.map((n) => [n.id, n]))
  const edges = diagram.edges.flatMap((e) => {
    const from = nodes.get(e.from)
    const to = nodes.get(e.to)
    if (!from || !to) return []
    const twoWay = diagram.edges.some((o) => o.from === e.to && o.to === e.from)
    const a = borderPoint(from, to)
    const b = borderPoint(to, from)
    // Shift each of a pair of opposite arrows sideways, so they do not overlap.
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const shift = twoWay ? 8 : 0
    const dx = (-(b.y - a.y) / length) * shift
    const dy = ((b.x - a.x) / length) * shift
    return [{ edge: e, from, to, x1: a.x + dx, y1: a.y + dy, x2: b.x + dx, y2: b.y + dy }]
  })

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-bg">
      <svg
        viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`}
        className="block w-full min-w-[640px]"
        role={edit ? 'group' : 'img'}
        aria-label={
          edit ? 'Diagram canvas' : `Diagram: ${describeDiagram(diagram).join('; ') || 'empty'}`
        }
        onPointerDown={(e) => e.target === e.currentTarget && edit?.onBackground()}
      >
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerUnits="userSpaceOnUse"
            markerWidth="11"
            markerHeight="11"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L10,5 L0,10 z" className="fill-muted" />
          </marker>
        </defs>
        {edges.map(({ edge, from, to, x1, y1, x2, y2 }) => (
          <g
            key={edge.id}
            {...(edit && {
              role: 'button',
              tabIndex: 0,
              'aria-label': `Arrow from ${from.label} to ${to.label}`,
              'aria-pressed': edit.selected === edge.id,
              onPointerDown: () => edit.onEdgeSelect(edge.id),
              onFocus: () => edit.onEdgeSelect(edge.id),
              className: 'cursor-pointer outline-none',
            })}
          >
            {edit && <line {...{ x1, y1, x2, y2 }} stroke="transparent" strokeWidth="18" />}
            <line
              {...{ x1, y1, x2, y2 }}
              className={edit?.selected === edge.id ? 'stroke-accent' : 'stroke-muted'}
              strokeWidth={edit?.selected === edge.id ? 3 : 1.5}
              markerEnd="url(#arrow)"
            />
            {edge.label && (
              <text
                x={(x1 + x2) / 2}
                y={(y1 + y2) / 2 - 6}
                textAnchor="middle"
                className="fill-text stroke-bg text-[13px]"
                strokeWidth="4"
                paintOrder="stroke"
              >
                {edge.label}
              </text>
            )}
          </g>
        ))}
        {diagram.nodes.map((n) => {
          const kind = KIND_LABEL.get(n.kind)!
          const renamed = n.label !== kind
          const selected = edit?.selected === n.id
          return (
            <g
              key={n.id}
              transform={`translate(${n.x} ${n.y})`}
              {...(edit && {
                role: 'button',
                tabIndex: 0,
                'data-node': n.id,
                'aria-label': renamed ? `${n.label}, ${kind}` : kind,
                'aria-pressed': selected,
                onPointerDown: (e: PointerEvent<SVGGElement>) => edit.onNodeDown(n, e),
                onKeyDown: (e: KeyboardEvent<SVGGElement>) => edit.onNodeKey(n, e),
                className: 'cursor-move touch-none select-none outline-none',
              })}
            >
              <rect
                width={NODE.width}
                height={NODE.height}
                rx="8"
                className={`fill-surface ${selected ? 'stroke-accent' : 'stroke-muted'}`}
                strokeWidth={selected ? 3 : 1.5}
              />
              <text
                x={NODE.width / 2}
                y={renamed ? 23 : 31}
                textAnchor="middle"
                className="fill-text text-[15px] font-medium"
              >
                {n.label.length > 17 ? `${n.label.slice(0, 16)}…` : n.label}
              </text>
              {renamed && (
                <text
                  x={NODE.width / 2}
                  y={41}
                  textAnchor="middle"
                  className="fill-muted text-[12px]"
                >
                  {kind}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
