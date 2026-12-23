import type { MDXProps } from 'mdx/types'
import type { ComponentType } from 'react'

export type Level = 'SD' | 'HLD' | 'LLD'
export type Difficulty = 'Beginner' | 'Intermediate' | 'Expert'
export const DIFFICULTIES: Difficulty[] = ['Beginner', 'Intermediate', 'Expert']
export const DIFFICULTY_RANK: Record<Difficulty, number> = {
  Beginner: 0,
  Intermediate: 1,
  Expert: 2,
}

export interface TopicFrontmatter {
  slug: string
  title: string
  level: Level
  difficulty?: Difficulty
  tags?: string[]
  prerequisites?: string[]
  nextLevel?: string[]
  summary?: string
}

export interface TopicModule {
  default: ComponentType<MDXProps>
  frontmatter: TopicFrontmatter
}

export interface Topic extends TopicFrontmatter {
  path: string
  Component: ComponentType<MDXProps>
  rawPath: string
}

export interface ProsConsBlock {
  pros: string[]
  cons: string[]
  realWorld?: string
  topicSlug?: string
  topicTitle?: string
}

export interface InterviewFrontmatter {
  slug: string
  title: string
  prompt: string
  references?: string[]
  rubric?: string[]
  /** One area id or topic slug per rubric item, in the same order. */
  rubricSkills?: string[]
  summary?: string
}

export interface InterviewModule {
  default: ComponentType<MDXProps>
  frontmatter: InterviewFrontmatter
}

export interface InterviewQuestion extends InterviewFrontmatter {
  path: string
  Component: ComponentType<MDXProps>
}

export interface WarStoryFrontmatter {
  slug: string
  title: string
  date: string
  company: string
  impact: string
  summary: string
  preventedBy?: string[]
  tags?: string[]
}

export interface WarStoryModule {
  default: ComponentType<MDXProps>
  frontmatter: WarStoryFrontmatter
}

export interface WarStory extends WarStoryFrontmatter {
  path: string
  Component: ComponentType<MDXProps>
}

export interface EstimationFrontmatter {
  slug: string
  title: string
  prompt: string
  expectedRange: string
  category?: string
  hints?: string[]
}

export interface EstimationModule {
  default: ComponentType<MDXProps>
  frontmatter: EstimationFrontmatter
}

export interface EstimationDrill extends EstimationFrontmatter {
  path: string
  Component: ComponentType<MDXProps>
}

export interface JourneyFrontmatter {
  slug: string
  title: string
  subtitle: string
  hero: string
  product: string
  duration: string
  finalScale: string
  topicsUsed?: string[]
  tags?: string[]
}

export interface JourneyModule {
  default: ComponentType<MDXProps>
  frontmatter: JourneyFrontmatter
}

export interface Journey extends JourneyFrontmatter {
  path: string
  rawPath: string
  Component: ComponentType<MDXProps>
}

export interface JourneyPartFrontmatter {
  slug: string
  journey: string
  part: number
  title: string
  chirpMoment: string
  topic?: string
  topics?: string[]
  checkQuestion?: string
}

export interface JourneyPartModule {
  default: ComponentType<MDXProps>
  frontmatter: JourneyPartFrontmatter
}

export interface JourneyPart extends JourneyPartFrontmatter {
  path: string
  rawPath: string
  readingTimeMinutes: number
  Component: ComponentType<MDXProps>
}

export interface InterviewExerciseFrontmatter {
  slug: string
  title: string
  scenario: string
  journeyRef: string
  level: string
  duration: string
}

export interface InterviewExerciseModule {
  default: ComponentType<MDXProps>
  frontmatter: InterviewExerciseFrontmatter
}

export interface InterviewExercise extends InterviewExerciseFrontmatter {
  path: string
  Component: ComponentType<MDXProps>
  difficulty: Difficulty
}

export type ChatRole = 'user' | 'assistant'

export interface ChatMessage {
  role: ChatRole
  content: string
}
