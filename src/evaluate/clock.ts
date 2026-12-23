import { DESIGN_SECTIONS } from './designSections.ts'

/** Time already used, and when the clock was last started if it is running. */
export interface Clock {
  spent: number
  startedAt?: number
}

export const MINUTE = 60_000
export const INTERVIEW_MINUTES = DESIGN_SECTIONS.reduce((sum, s) => sum + s.minutes, 0)

export function usedMs(clock: Clock, now: number): number {
  return clock.spent + (clock.startedAt ? Math.max(0, now - clock.startedAt) : 0)
}
