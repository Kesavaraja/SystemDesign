import { z } from 'zod'
import rawContent from 'virtual:raw-content'
import type {
  EstimationDrill,
  EstimationModule,
  InterviewExercise,
  InterviewExerciseModule,
  InterviewModule,
  InterviewQuestion,
  Journey,
  JourneyModule,
  JourneyPart,
  JourneyPartModule,
  Topic,
  TopicModule,
  WarStory,
  WarStoryModule,
} from '../types'

const topicFrontmatterSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  level: z.enum(['SD', 'HLD', 'LLD']),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Expert']).optional(),
  tags: z.array(z.string()).optional(),
  prerequisites: z.array(z.string()).optional(),
  nextLevel: z.array(z.string()).optional(),
  summary: z.string().optional(),
})

const interviewFrontmatterSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  prompt: z.string().min(1),
  references: z.array(z.string()).optional(),
  rubric: z.array(z.string()).optional(),
  rubricSkills: z.array(z.string()).optional(),
  summary: z.string().optional(),
})

const topicModules = import.meta.glob<TopicModule>(
  ['/content/sd/*.mdx', '/content/hld/*.mdx', '/content/lld/*.mdx'],
  { eager: true },
)


const interviewModules = import.meta.glob<InterviewModule>(
  '/content/interview/*.mdx',
  { eager: true },
)

const warStoryModules = import.meta.glob<WarStoryModule>(
  '/content/war-stories/*.mdx',
  { eager: true },
)

const warStoryFrontmatterSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  date: z.string(),
  company: z.string(),
  impact: z.string(),
  summary: z.string(),
  preventedBy: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
})

const estimationModules = import.meta.glob<EstimationModule>(
  '/content/estimation/*.mdx',
  { eager: true },
)

const journeyModules = import.meta.glob<JourneyModule>(
  '/content/journey/*.mdx',
  { eager: true },
)

const journeyPartModules = import.meta.glob<JourneyPartModule>(
  '/content/journey/*/*.mdx',
  { eager: true },
)

const interviewExerciseModules = import.meta.glob<InterviewExerciseModule>(
  '/content/interview-journeys/*.mdx',
  { eager: true },
)

const interviewExerciseFrontmatterSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  scenario: z.string().min(1),
  journeyRef: z.string().min(1),
  level: z.string().min(1),
  duration: z.string().min(1),
})

const journeyFrontmatterSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  hero: z.string().min(1),
  product: z.string().min(1),
  duration: z.string().min(1),
  finalScale: z.string().min(1),
  topicsUsed: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
})

const journeyPartFrontmatterSchema = z.object({
  slug: z.string().min(1),
  journey: z.string().min(1),
  part: z.number().int().positive(),
  title: z.string().min(1),
  chirpMoment: z.string().min(1),
  topic: z.string().optional(),
  topics: z.array(z.string()).optional(),
  checkQuestion: z.string().optional(),
})

const estimationFrontmatterSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  prompt: z.string().min(1),
  expectedRange: z.string().min(1),
  category: z.string().optional(),
  hints: z.array(z.string()).optional(),
})

function loadTopics(): Topic[] {
  const list: Topic[] = []
  for (const [path, mod] of Object.entries(topicModules)) {
    const parsed = topicFrontmatterSchema.safeParse(mod.frontmatter)
    if (!parsed.success) {
      console.error(`Invalid frontmatter in ${path}`, parsed.error.flatten())
      continue
    }
    list.push({
      ...parsed.data,
      path,
      rawPath: path,
      Component: mod.default,
    })
  }
  const order: Record<string, number> = { SD: 0, HLD: 1, LLD: 2 }
  list.sort((a, b) => order[a.level] - order[b.level] || a.title.localeCompare(b.title))
  return list
}

function loadInterviewQuestions(): InterviewQuestion[] {
  const list: InterviewQuestion[] = []
  for (const [path, mod] of Object.entries(interviewModules)) {
    const parsed = interviewFrontmatterSchema.safeParse(mod.frontmatter)
    if (!parsed.success) {
      console.error(`Invalid frontmatter in ${path}`, parsed.error.flatten())
      continue
    }
    list.push({ ...parsed.data, path, Component: mod.default })
  }
  list.sort((a, b) => a.title.localeCompare(b.title))
  return list
}

function loadWarStories(): WarStory[] {
  const list: WarStory[] = []
  for (const [path, mod] of Object.entries(warStoryModules)) {
    const parsed = warStoryFrontmatterSchema.safeParse(mod.frontmatter)
    if (!parsed.success) {
      console.error(`Invalid frontmatter in ${path}`, parsed.error.flatten())
      continue
    }
    list.push({ ...parsed.data, path, Component: mod.default })
  }
  list.sort((a, b) => (b.date < a.date ? -1 : 1))
  return list
}

function loadEstimationDrills(): EstimationDrill[] {
  const list: EstimationDrill[] = []
  for (const [path, mod] of Object.entries(estimationModules)) {
    const parsed = estimationFrontmatterSchema.safeParse(mod.frontmatter)
    if (!parsed.success) {
      console.error(`Invalid frontmatter in ${path}`, parsed.error.flatten())
      continue
    }
    list.push({ ...parsed.data, path, Component: mod.default })
  }
  list.sort((a, b) => a.title.localeCompare(b.title))
  return list
}

function loadJourneys(): Journey[] {
  const list: Journey[] = []
  for (const [path, mod] of Object.entries(journeyModules)) {
    const parsed = journeyFrontmatterSchema.safeParse(mod.frontmatter)
    if (!parsed.success) {
      console.error(`Invalid frontmatter in ${path}`, parsed.error.flatten())
      continue
    }
    list.push({ ...parsed.data, path, rawPath: path, Component: mod.default })
  }
  list.sort((a, b) => a.title.localeCompare(b.title))
  return list
}

function computeReadingTimeMinutes(raw: string | undefined): number {
  if (!raw) return 1
  const body = raw.replace(/^---[\s\S]*?---\s*/m, '')
  const words = body.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 225))
}

function loadJourneyParts(): JourneyPart[] {
  const list: JourneyPart[] = []
  for (const [path, mod] of Object.entries(journeyPartModules)) {
    const parsed = journeyPartFrontmatterSchema.safeParse(mod.frontmatter)
    if (!parsed.success) {
      console.error(`Invalid frontmatter in ${path}`, parsed.error.flatten())
      continue
    }
    list.push({
      ...parsed.data,
      path,
      rawPath: path,
      readingTimeMinutes: computeReadingTimeMinutes(rawContent[path]),
      Component: mod.default,
    })
  }
  list.sort((a, b) => a.part - b.part)
  return list
}

function loadInterviewExercises(): InterviewExercise[] {
  const list: InterviewExercise[] = []
  for (const [path, mod] of Object.entries(interviewExerciseModules)) {
    const parsed = interviewExerciseFrontmatterSchema.safeParse(mod.frontmatter)
    if (!parsed.success) {
      console.error(`Invalid frontmatter in ${path}`, parsed.error.flatten())
      continue
    }
    list.push({
      ...parsed.data,
      path,
      Component: mod.default,
      difficulty: 'Intermediate',
    })
  }
  list.sort((a, b) => a.title.localeCompare(b.title))
  return list
}

export const topics: Topic[] = loadTopics()
export const interviewQuestions: InterviewQuestion[] = loadInterviewQuestions()
export const warStories: WarStory[] = loadWarStories()
export const estimationDrills: EstimationDrill[] = loadEstimationDrills()
export const journeys: Journey[] = loadJourneys()
export const journeyParts: JourneyPart[] = loadJourneyParts()
export const interviewExercises: InterviewExercise[] = loadInterviewExercises()

// Backfill exercise difficulty from the referenced journey part's primary topic.
for (const e of interviewExercises) {
  const [journeySlug, partSlug] = e.journeyRef.split(':')
  if (!journeySlug || !partSlug) continue
  const part = journeyParts.find((p) => p.journey === journeySlug && p.slug === partSlug)
  if (!part) continue
  const primaryTopicSlug = part.topic ?? part.topics?.[0]
  if (!primaryTopicSlug) continue
  const topic = topics.find((t) => t.slug === primaryTopicSlug)
  if (topic?.difficulty) e.difficulty = topic.difficulty
}

const topicBySlug = new Map(topics.map((t) => [t.slug, t]))
const interviewBySlug = new Map(interviewQuestions.map((q) => [q.slug, q]))
const warStoryBySlug = new Map(warStories.map((s) => [s.slug, s]))
const estimationBySlug = new Map(estimationDrills.map((d) => [d.slug, d]))
const journeyBySlug = new Map(journeys.map((j) => [j.slug, j]))
const interviewExerciseBySlug = new Map(interviewExercises.map((e) => [e.slug, e]))

export function getTopic(slug: string): Topic | undefined {
  return topicBySlug.get(slug)
}

export function getInterview(slug: string): InterviewQuestion | undefined {
  return interviewBySlug.get(slug)
}

export function getWarStory(slug: string): WarStory | undefined {
  return warStoryBySlug.get(slug)
}

export function getEstimation(slug: string): EstimationDrill | undefined {
  return estimationBySlug.get(slug)
}

export function getJourney(slug: string): Journey | undefined {
  return journeyBySlug.get(slug)
}

export function partsForJourney(journeySlug: string): JourneyPart[] {
  return journeyParts.filter((p) => p.journey === journeySlug).sort((a, b) => a.part - b.part)
}

export function getJourneyPart(journeySlug: string, partSlug: string): JourneyPart | undefined {
  return journeyParts.find((p) => p.journey === journeySlug && p.slug === partSlug)
}

export function journeyPartsReferencingTopic(topicSlug: string): JourneyPart[] {
  return journeyParts.filter(
    (p) => p.topic === topicSlug || (p.topics?.includes(topicSlug) ?? false),
  )
}

export function getInterviewExercise(slug: string): InterviewExercise | undefined {
  return interviewExerciseBySlug.get(slug)
}

export function topicsByLevel(level: 'SD' | 'HLD' | 'LLD') {
  return topics.filter((t) => t.level === level)
}

export function getRawTopicSource(path: string): string | undefined {
  return rawContent[path]
}

export function resolveNextLevelRef(ref: string): Topic | undefined {
  // ref is like "lld/outbox-pattern" or just "outbox-pattern"
  const slug = ref.includes('/') ? ref.split('/').pop()! : ref
  return topicBySlug.get(slug)
}
