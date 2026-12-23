#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { AREAS, resolveSkill } from '../src/evaluate/areas.ts'
import { QUESTIONS, questionIn } from '../src/evaluate/questions.ts'
import { extractTopicLinks, loadAllContent, parseFrontmatter, walkMdx } from './lib-content.mjs'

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

// Evaluation: every topic belongs to one skill area, and every question and
// rubric item points at something that exists.
const areaTopics = AREAS.flatMap((a) => a.topics)
for (const slug of topicSlugs) {
  const n = areaTopics.filter((t) => t === slug).length
  if (n !== 1) errors.push(`evaluate/areas.ts: topic "${slug}" is in ${n} areas (expected 1)`)
}
for (const slug of areaTopics) {
  if (!topicSlugs.has(slug)) errors.push(`evaluate/areas.ts: unknown topic "${slug}"`)
}

const drillSlugs = new Set(
  walkMdx(join(ROOT, 'content', 'estimation')).map(
    (p) => parseFrontmatter(readFileSync(p, 'utf-8'))?.slug,
  ),
)
const questionIds = new Set()
for (const q of QUESTIONS) {
  const where = `evaluate/bank: "${q.id}"`
  if (questionIds.has(q.id)) errors.push(`${where}: duplicate id`)
  questionIds.add(q.id)
  if (!topicSlugs.has(q.topic)) errors.push(`${where}: unknown topic "${q.topic}"`)
  if (q.drill && !drillSlugs.has(q.drill)) errors.push(`${where}: unknown drill "${q.drill}"`)
  if (q.kind === 'generated' || q.kind === 'numeric') {
    // Try many sessions, since the numbers differ in each.
    for (let i = 0; i < 200; i++) {
      const { accept, prompt, explain } = questionIn(`check-${i}`, q.id)
      if (!(accept[0] > 0 && accept[0] <= accept[1])) errors.push(`${where}: bad accept range`)
      if (/NaN|undefined|Infinity/.test(prompt + explain)) errors.push(`${where}: broken text`)
      if (q.kind === 'numeric') break
    }
    continue
  }
  if (new Set(q.options).size !== q.options.length) errors.push(`${where}: repeated option`)
  if (q.kind === 'order') continue
  if (q.answer.some((i) => !q.options[i])) errors.push(`${where}: answer index out of range`)
  if (q.kind === 'multi' ? q.answer.length < 1 : q.answer.length !== 1) {
    errors.push(`${where}: wrong number of answers for "${q.kind}"`)
  }
}
for (const slug of topicSlugs) {
  const n = QUESTIONS.filter((q) => q.topic === slug).length
  if (n < 2) errors.push(`evaluate/bank: topic "${slug}" has ${n} questions (expected 2 or more)`)
}

for (const path of walkMdx(join(ROOT, 'content', 'interview'))) {
  const rel = relative(ROOT, path)
  const fm = parseFrontmatter(readFileSync(path, 'utf-8'))
  const skills = String(fm?.rubricSkills ?? '')
    .replace(/^\[|\]$/g, '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const rubric = Array.isArray(fm?.rubric) ? fm.rubric : []
  if (skills.length !== rubric.length) {
    errors.push(`${rel}: ${rubric.length} rubric items but ${skills.length} rubricSkills`)
  }
  for (const s of skills) {
    if (!resolveSkill(s)) errors.push(`${rel}: rubricSkills has unknown area or topic "${s}"`)
  }
}

console.log(`Evaluation: ${AREAS.length} areas   ${QUESTIONS.length} questions`)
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
