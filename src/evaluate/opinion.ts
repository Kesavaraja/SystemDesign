import { z } from 'zod'

/** What an AI reviewer said about each rubric item. Advice only; it is never scored. */
export const opinionSchema = z.array(
  z.object({
    mark: z.enum(['covered', 'partly', 'missed']),
    /** The sentence it relied on, if that sentence is really in the answer. */
    quote: z.string().nullable(),
    reason: z.string(),
  }),
)

export type Opinion = z.infer<typeof opinionSchema>
