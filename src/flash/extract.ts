import { parseMdxBody } from '../book/parse'
import { getJourney, getRawTopicSource, getTopic, journeyParts, topics } from '../content'
import type { Difficulty, Level } from '../types'
import type { MistakeFlashcard } from './mistakes'

export type FlashcardKind = Flashcard['kind']

export interface TopicFlashcard {
  kind: 'topic'
  id: string
  topicSlug: string
  topicTitle: string
  level: Level
  difficulty?: Difficulty
  side: 'pros' | 'cons'
  prompt: string
  items: string[]
  realWorld?: string
}

export interface JourneyFlashcardTopicRef {
  slug: string
  title: string
}

export interface JourneyFlashcard {
  kind: 'journey'
  id: string
  journeySlug: string
  journeyTitle: string
  product: string
  part: number
  partSlug: string
  partTitle: string
  prompt: string
  topics: JourneyFlashcardTopicRef[]
}

export type Flashcard = TopicFlashcard | JourneyFlashcard | MistakeFlashcard

function cardsForTopic(
  slug: string,
  title: string,
  level: Level,
  difficulty: Difficulty | undefined,
  path: string,
): TopicFlashcard[] {
  const raw = getRawTopicSource(path)
  if (!raw) return []
  const blocks = parseMdxBody(raw)
  const out: TopicFlashcard[] = []
  let i = 0
  for (const b of blocks) {
    if (b.type !== 'proscons') continue
    if (b.pros.length > 0) {
      out.push({
        kind: 'topic',
        id: `${slug}-pros-${i}`,
        topicSlug: slug,
        topicTitle: title,
        level,
        difficulty,
        side: 'pros',
        prompt: `Name the main pros of ${title}.`,
        items: b.pros,
        realWorld: b.realWorld,
      })
    }
    if (b.cons.length > 0) {
      out.push({
        kind: 'topic',
        id: `${slug}-cons-${i}`,
        topicSlug: slug,
        topicTitle: title,
        level,
        difficulty,
        side: 'cons',
        prompt: `Name the main cons of ${title}.`,
        items: b.cons,
        realWorld: b.realWorld,
      })
    }
    i += 1
  }
  return out
}

function cardForJourneyPart(): JourneyFlashcard[] {
  const out: JourneyFlashcard[] = []
  for (const p of journeyParts) {
    const journey = getJourney(p.journey)
    if (!journey) continue
    const topicSlugs: string[] = []
    if (p.topic) topicSlugs.push(p.topic)
    if (p.topics) topicSlugs.push(...p.topics)
    const seen = new Set<string>()
    const topicRefs: JourneyFlashcardTopicRef[] = []
    for (const slug of topicSlugs) {
      if (seen.has(slug)) continue
      seen.add(slug)
      const t = getTopic(slug)
      topicRefs.push({ slug, title: t?.title ?? slug })
    }
    out.push({
      kind: 'journey',
      id: `journey-${p.journey}-${p.slug}`,
      journeySlug: p.journey,
      journeyTitle: journey.title,
      product: journey.product,
      part: p.part,
      partSlug: p.slug,
      partTitle: p.title,
      prompt: p.chirpMoment,
      topics: topicRefs,
    })
  }
  return out
}

let cache: Flashcard[] | null = null

export function allFlashcards(): Flashcard[] {
  if (cache) return cache
  const out: Flashcard[] = []
  for (const t of topics) {
    out.push(...cardsForTopic(t.slug, t.title, t.level, t.difficulty, t.rawPath))
  }
  out.push(...cardForJourneyPart())
  cache = out
  return out
}

export function flashcardsBySource(source: 'all' | 'topic' | 'journey'): Flashcard[] {
  const all = allFlashcards()
  if (source === 'all') return all
  return all.filter((c) => c.kind === source)
}
