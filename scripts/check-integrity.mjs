#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { extractTopicLinks, loadAllContent } from './lib-content.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const { topics, journeys, parts, stories } = loadAllContent(ROOT)

const errors = []
const warnings = []

const topicSlugs = new Set(topics.map((t) => t.slug))

const slugCounts = new Map()
for (const t of topics) {
  slugCounts.set(t.slug, (slugCounts.get(t.slug) || 0) + 1)
}
for (const [slug, n] of slugCounts) {
  if (n > 1) errors.push(`Duplicate topic slug: "${slug}" appears ${n} times`)
}

const journeySlugs = new Set(journeys.map((j) => j.slug))

for (const p of parts) {
  const rel = relative(ROOT, p._path)
  if (!p.journey) {
    errors.push(`${rel}: missing "journey" field`)
    continue
  }
  if (!journeySlugs.has(p.journey)) {
    errors.push(`${rel}: references unknown journey "${p.journey}"`)
  }
  const fmTopics = []
  if (p.topic) fmTopics.push(p.topic)
  if (Array.isArray(p.topics)) fmTopics.push(...p.topics)
  for (const t of fmTopics) {
    if (!topicSlugs.has(t)) {
      errors.push(`${rel}: references unknown topic slug "${t}"`)
    }
  }
  const src = readFileSync(p._path, 'utf-8')
  const bodyLinks = extractTopicLinks(src)
  for (const t of bodyLinks) {
    if (!topicSlugs.has(t)) {
      errors.push(`${rel}: body link /topic/${t} points to unknown topic`)
    }
  }
  const totalRefs = new Set([...fmTopics, ...bodyLinks])
  if (totalRefs.size === 0) {
    const partNo = typeof p.part === 'number' ? p.part : parseInt(p.part, 10)
    if (partNo === 1) {
      // Part 1 is the intro — setting up the problem, no fix yet
      warnings.push(`${rel}: zero topic references (intro part — allowed)`)
    } else {
      errors.push(`${rel}: zero topic references (no frontmatter topic/topics and no body links)`)
    }
  }
}

for (const j of journeys) {
  const rel = relative(ROOT, j._path)
  if (Array.isArray(j.topicsUsed)) {
    for (const t of j.topicsUsed) {
      if (!topicSlugs.has(t)) {
        errors.push(`${rel}: topicsUsed references unknown topic "${t}"`)
      }
    }
  }
}

for (const s of stories) {
  const rel = relative(ROOT, s._path)
  const src = readFileSync(s._path, 'utf-8')
  const bodyLinks = extractTopicLinks(src)
  for (const t of bodyLinks) {
    if (!topicSlugs.has(t)) {
      errors.push(`${rel}: body link /topic/${t} points to unknown topic`)
    }
  }
  if (Array.isArray(s.preventedBy)) {
    for (const t of s.preventedBy) {
      if (!topicSlugs.has(t)) {
        warnings.push(`${rel}: preventedBy references unknown topic "${t}"`)
      }
    }
  }
}

console.log(`Topics: ${topics.length}   Journeys: ${journeys.length}   Parts: ${parts.length}   War stories: ${stories.length}`)

if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`)
  for (const w of warnings) console.log('  ' + w)
}

if (errors.length) {
  console.error(`\nErrors (${errors.length}):`)
  for (const e of errors) console.error('  ' + e)
  process.exit(1)
}

console.log('\nContent integrity: OK')
