import type { Root } from 'mdast'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import { unified } from 'unified'

export interface ParsedProsCons {
  type: 'proscons'
  pros: string[]
  cons: string[]
  realWorld?: string
}

export interface ParsedMarkdown {
  type: 'md'
  tree: Root
}

export type ParsedBlock = ParsedProsCons | ParsedMarkdown

const PROSCONS_RE =
  /<ProsCons\s+([\s\S]*?)\/>/g

function parseStringArray(src: string): string[] {
  // src is like: ["a", "b", "c"]
  // Keep it tolerant of newlines inside.
  try {
    // Replace "smart quotes" if any and attempt JSON parse
    const normalized = src
      .replace(/“|”/g, '"')
      .replace(/‘|’/g, "'")
    return JSON.parse(normalized)
  } catch {
    // Fallback: match quoted strings
    const matches = src.match(/"([^"\\]|\\.)*"/g) ?? []
    return matches.map((m) => JSON.parse(m))
  }
}

function parseProsConsAttrs(attrs: string): ParsedProsCons {
  const prosMatch = attrs.match(/pros=\{([\s\S]*?)\}\s*(?:cons=|realWorld=|$)/)
  const consMatch = attrs.match(/cons=\{([\s\S]*?)\}\s*(?:pros=|realWorld=|$)/)
  const realMatch = attrs.match(/realWorld="((?:[^"\\]|\\.)*)"/)
  return {
    type: 'proscons',
    pros: prosMatch ? parseStringArray(prosMatch[1]) : [],
    cons: consMatch ? parseStringArray(consMatch[1]) : [],
    realWorld: realMatch ? realMatch[1].replace(/\\"/g, '"') : undefined,
  }
}

const mdParser = unified().use(remarkParse).use(remarkGfm)

export function parseMdxBody(source: string): ParsedBlock[] {
  // Strip YAML frontmatter.
  const withoutFrontmatter = source.replace(/^---\n[\s\S]*?\n---\n?/, '')

  const blocks: ParsedBlock[] = []
  let lastIndex = 0
  let m: RegExpExecArray | null
  PROSCONS_RE.lastIndex = 0
  while ((m = PROSCONS_RE.exec(withoutFrontmatter)) !== null) {
    const before = withoutFrontmatter.slice(lastIndex, m.index).trim()
    if (before) {
      blocks.push({ type: 'md', tree: mdParser.parse(before) as Root })
    }
    blocks.push(parseProsConsAttrs(m[1]))
    lastIndex = m.index + m[0].length
  }
  const tail = withoutFrontmatter.slice(lastIndex).trim()
  if (tail) {
    blocks.push({ type: 'md', tree: mdParser.parse(tail) as Root })
  }
  return blocks
}
