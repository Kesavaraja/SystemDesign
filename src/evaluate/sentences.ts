import { describeDiagram, type Diagram } from './diagram.ts'

/** Splits written notes into sentences, one per line or full stop. */
export function sentences(text: string): string[] {
  return text
    .split(/\n+|(?<=[.!?])\s+/)
    .map((s) => s.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim())
    .filter((s) => /[\p{L}\p{N}]/u.test(s))
}

export interface EvidenceGroup {
  title: string
  lines: string[]
}

/** Everything in an answer that can be picked as proof of a rubric item. */
export function proofOptions(
  titles: string[],
  sections: string[],
  diagram: Diagram | undefined,
): EvidenceGroup[] {
  const groups = titles.map((title, i) => ({ title, lines: sentences(sections[i] ?? '') }))
  groups.push({ title: 'Diagram', lines: diagram ? describeDiagram(diagram) : [] })
  return groups
    .map((g) => ({ ...g, lines: [...new Set(g.lines)] }))
    .filter((g) => g.lines.length > 0)
}
