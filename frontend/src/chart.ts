import type { AspectResult } from './api'

/** The neutral score: bars grow right (above) or left (below) from it. */
export const NEUTRAL_SCORE = 3
const MIN_SCORE = 1
const MAX_SCORE = 5

export type Tone = 'above' | 'below' | 'neutral' | 'none'

export interface ScoreBar {
  aspect: string
  mean: number | null
  mentions: number
  tone: Tone
  /** where the bar starts and how wide it is, as percentages of the 1-to-5 track */
  start: number
  width: number
}

/** Position of a score on the 1-to-5 track, in percent. */
export const scorePosition = (score: number) =>
  ((Math.min(MAX_SCORE, Math.max(MIN_SCORE, score)) - MIN_SCORE) / (MAX_SCORE - MIN_SCORE)) * 100

const toneOf = (mean: number | null): Tone =>
  mean === null
    ? 'none'
    : mean > NEUTRAL_SCORE
      ? 'above'
      : mean < NEUTRAL_SCORE
        ? 'below'
        : 'neutral'

/** One bar per aspect, sorted from the highest average to the lowest; aspects that were
 *  never mentioned come last, without a bar. */
export function scoreBars(aspects: AspectResult[]): ScoreBar[] {
  const neutral = scorePosition(NEUTRAL_SCORE)
  return aspects
    .map((item) => {
      const mean = item.mean_score
      const end = mean === null ? neutral : scorePosition(mean)
      return {
        aspect: item.aspect,
        mean,
        mentions: item.mention_count,
        tone: toneOf(mean),
        start: Math.min(neutral, end),
        width: Math.abs(end - neutral),
      }
    })
    .sort((a, b) => (b.mean ?? -Infinity) - (a.mean ?? -Infinity))
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** The chart's title: what the numbers say, as a sentence. */
export function chartFinding(aspects: AspectResult[]): string {
  const scored = scoreBars(aspects).filter((bar) => bar.mean !== null)
  if (scored.length === 0) {
    return 'No aspect was mentioned in the reviews'
  }
  const top = scored[0]
  const score = (bar: ScoreBar) => bar.mean!.toFixed(1)
  if (scored.length === 1) {
    return `${capitalize(top.aspect)} averages ${score(top)} out of 5`
  }
  const bottom = scored[scored.length - 1]
  if (top.mean === bottom.mean) {
    return `Every aspect averages ${score(top)} out of 5`
  }
  return `${capitalize(top.aspect)} scores highest (${score(top)}), ${bottom.aspect} lowest (${score(bottom)})`
}
