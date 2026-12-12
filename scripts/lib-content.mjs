import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

export function parseFrontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---/)
  if (!m) return null
  const body = m[1]
  const out = {}
  const lines = body.split('\n')
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }
    const kv = line.match(/^([a-zA-Z_][\w-]*):\s*(.*)$/)
    if (!kv) {
      i++
      continue
    }
    const key = kv[1]
    const rest = kv[2]
    if (rest === '' || rest === undefined) {
      const items = []
      let j = i + 1
      while (j < lines.length && /^\s+-\s+/.test(lines[j])) {
        items.push(stripQuotes(lines[j].replace(/^\s+-\s+/, '').trim()))
        j++
      }
      out[key] = items
      i = j
      continue
    }
    out[key] = parseScalar(rest)
    i++
  }
  return out
}

function stripQuotes(s) {
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1)
  }
  return s
}

function parseScalar(s) {
  s = s.trim()
  if (!s) return ''
  if (/^-?\d+$/.test(s)) return Number(s)
  return stripQuotes(s)
}

export function walkMdx(dir) {
  const out = []
  let entries
  try {
    entries = readdirSync(dir)
  } catch {
    return out
  }
  for (const name of entries) {
    const abs = join(dir, name)
    const st = statSync(abs)
    if (st.isDirectory()) {
      out.push(...walkMdx(abs))
    } else if (name.endsWith('.mdx')) {
      out.push(abs)
    }
  }
  return out
}

export function loadAllContent(root) {
  const topics = []
  const journeys = []
  const parts = []
  const stories = []
  const topicDirs = ['sd', 'hld', 'lld']
  for (const d of topicDirs) {
    for (const abs of walkMdx(join(root, 'content', d))) {
      const fm = parseFrontmatter(readFileSync(abs, 'utf-8'))
      if (fm) topics.push({ ...fm, _path: abs, _level: d.toUpperCase() })
    }
  }
  for (const abs of walkMdx(join(root, 'content', 'journey'))) {
    const rel = abs.slice(root.length + 1)
    const fm = parseFrontmatter(readFileSync(abs, 'utf-8'))
    if (!fm) continue
    const segs = rel.split('/')
    if (segs.length === 3) {
      journeys.push({ ...fm, _path: abs })
    } else {
      parts.push({ ...fm, _path: abs, _journeySlug: fm.journey })
    }
  }
  for (const abs of walkMdx(join(root, 'content', 'war-stories'))) {
    const fm = parseFrontmatter(readFileSync(abs, 'utf-8'))
    if (fm) stories.push({ ...fm, _path: abs })
  }
  return { topics, journeys, parts, stories }
}

export function extractTopicLinks(src) {
  const slugs = new Set()
  const re = /\/topic\/([a-z0-9-]+)/g
  let m
  while ((m = re.exec(src)) !== null) {
    slugs.add(m[1])
  }
  return [...slugs]
}
