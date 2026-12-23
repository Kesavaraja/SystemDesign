// An architecture sketch: labelled boxes and arrows. Plain data, so it can be
// saved with a design attempt and listed as evidence when marking.

export const NODE_KINDS = [
  { kind: 'client', label: 'Client' },
  { kind: 'cdn', label: 'CDN' },
  { kind: 'balancer', label: 'Load balancer' },
  { kind: 'service', label: 'Service' },
  { kind: 'worker', label: 'Worker' },
  { kind: 'cache', label: 'Cache' },
  { kind: 'database', label: 'Database' },
  { kind: 'queue', label: 'Queue' },
  { kind: 'storage', label: 'Object storage' },
  { kind: 'external', label: 'External system' },
] as const

export type NodeKind = (typeof NODE_KINDS)[number]['kind']

export interface DiagramNode {
  id: string
  kind: NodeKind
  label: string
  /** Top-left corner, in canvas units. */
  x: number
  y: number
}

export interface DiagramEdge {
  id: string
  from: string
  to: string
  label: string
}

export interface Diagram {
  nodes: DiagramNode[]
  edges: DiagramEdge[]
}

export const EMPTY_DIAGRAM: Diagram = { nodes: [], edges: [] }
export const CANVAS = { width: 960, height: 520 }
export const NODE = { width: 136, height: 52 }

const GRID = 8

function clamp(value: number, max: number): number {
  return Math.min(Math.max(0, Math.round(value / GRID) * GRID), max)
}

export function moveNode(d: Diagram, id: string, x: number, y: number): Diagram {
  return {
    ...d,
    nodes: d.nodes.map((n) =>
      n.id === id
        ? { ...n, x: clamp(x, CANVAS.width - NODE.width), y: clamp(y, CANVAS.height - NODE.height) }
        : n,
    ),
  }
}

/** Adds a box in the first free slot, scanning left to right, top to bottom. */
export function addNode(d: Diagram, kind: NodeKind, id: string): Diagram {
  const label = NODE_KINDS.find((k) => k.kind === kind)!.label
  const free = (x: number, y: number) =>
    d.nodes.every(
      (n) => Math.abs(n.x - x) >= NODE.width + GRID || Math.abs(n.y - y) >= NODE.height + GRID,
    )
  for (let y = 24; y <= CANVAS.height - NODE.height; y += 96) {
    for (let x = 24; x <= CANVAS.width - NODE.width; x += 192) {
      if (free(x, y)) return { ...d, nodes: [...d.nodes, { id, kind, label, x, y }] }
    }
  }
  return { ...d, nodes: [...d.nodes, { id, kind, label, x: 40, y: 40 }] }
}

/** Connects two boxes once per direction; connecting a box to itself does nothing. */
export function connect(d: Diagram, from: string, to: string, id: string): Diagram {
  if (from === to || d.edges.some((e) => e.from === from && e.to === to)) return d
  return { ...d, edges: [...d.edges, { id, from, to, label: '' }] }
}

export function removeNode(d: Diagram, id: string): Diagram {
  return {
    nodes: d.nodes.filter((n) => n.id !== id),
    edges: d.edges.filter((e) => e.from !== id && e.to !== id),
  }
}

/** Where a line between two box centres crosses the edge of the first box. */
export function borderPoint(from: DiagramNode, to: DiagramNode): { x: number; y: number } {
  const cx = from.x + NODE.width / 2
  const cy = from.y + NODE.height / 2
  const dx = to.x - from.x
  const dy = to.y - from.y
  if (dx === 0 && dy === 0) return { x: cx, y: cy }
  const scale = Math.min(
    dx === 0 ? Infinity : NODE.width / 2 / Math.abs(dx),
    dy === 0 ? Infinity : NODE.height / 2 / Math.abs(dy),
  )
  return { x: cx + dx * scale, y: cy + dy * scale }
}

/** The diagram in words, one line per arrow, then any unconnected boxes. */
export function describeDiagram(d: Diagram): string[] {
  const label = new Map(d.nodes.map((n) => [n.id, n.label]))
  const lines = d.edges.map((e) => {
    const arrow = `${label.get(e.from)} → ${label.get(e.to)}`
    return e.label.trim() ? `${arrow} (${e.label.trim()})` : arrow
  })
  const used = new Set(d.edges.flatMap((e) => [e.from, e.to]))
  return [...lines, ...d.nodes.filter((n) => !used.has(n.id)).map((n) => n.label)]
}
