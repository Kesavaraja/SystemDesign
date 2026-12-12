#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadAllContent } from './lib-content.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'public', 'og')
mkdirSync(OUT, { recursive: true })

function esc(s = '') {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function wrap(text, maxChars) {
  const words = String(text).split(/\s+/)
  const lines = []
  let line = ''
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars) {
      if (line) lines.push(line)
      line = w
    } else {
      line = line ? line + ' ' + w : w
    }
  }
  if (line) lines.push(line)
  return lines
}

function card({ kicker, title, subtitle }) {
  const titleLines = wrap(title, 32).slice(0, 3)
  const subLines = subtitle ? wrap(subtitle, 56).slice(0, 2) : []
  const titleY = 230
  const titleLH = 78
  const subY = titleY + titleLines.length * titleLH + 40
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0a0a0e"/>
      <stop offset="100%" stop-color="#14161e"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="80" y="130" width="60" height="4" fill="#78a0ff"/>
  <text x="80" y="110" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="500" letter-spacing="4" fill="#969cac">${esc(kicker)}</text>
  ${titleLines
    .map(
      (ln, i) =>
        `<text x="80" y="${titleY + i * titleLH}" font-family="Georgia, 'Times New Roman', serif" font-size="68" font-weight="600" fill="#e8eaf0">${esc(ln)}</text>`,
    )
    .join('\n  ')}
  ${subLines
    .map(
      (ln, i) =>
        `<text x="80" y="${subY + i * 36}" font-family="Inter, system-ui, sans-serif" font-size="26" fill="#969cac">${esc(ln)}</text>`,
    )
    .join('\n  ')}
  <text x="80" y="570" font-family="Inter, system-ui, sans-serif" font-size="20" font-weight="600" fill="#78a0ff">Design Ladder</text>
  <text x="80" y="596" font-family="Inter, system-ui, sans-serif" font-size="16" fill="#969cac">System design for L5 / L6 interviews</text>
</svg>
`
}

function writeCard(relPath, svg) {
  const full = join(OUT, relPath + '.svg')
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(full, svg)
}

const { topics, journeys, parts, stories } = loadAllContent(ROOT)

let count = 0

// Default
writeCard('default', card({ kicker: 'DESIGN LADDER', title: 'Learn system design the way engineers actually learn it', subtitle: 'Topics, journeys, war stories, interviews.' }))
count++

for (const t of topics) {
  writeCard(`topic/${t.slug}`, card({ kicker: `${t._level} · TOPIC`, title: t.title, subtitle: t.summary }))
  count++
}
for (const j of journeys) {
  writeCard(`journey/${j.slug}`, card({ kicker: `JOURNEY · ${(j.product || '').toUpperCase()}`, title: j.title, subtitle: j.subtitle }))
  count++
}
for (const p of parts) {
  const partNo = typeof p.part === 'number' ? p.part : parseInt(p.part, 10)
  writeCard(`journey/${p.journey}/${p.slug}`, card({ kicker: `${(p.journey || '').toUpperCase()} · PART ${partNo}`, title: p.title, subtitle: p.chirpMoment }))
  count++
}
for (const s of stories) {
  writeCard(`story/${s.slug}`, card({ kicker: 'WAR STORY', title: s.title, subtitle: s.summary }))
  count++
}

console.log(`Wrote ${count} OG cards (SVG) to public/og/`)
