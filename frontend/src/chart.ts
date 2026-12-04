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
  /** where the bar starts and how wide it is, as percentages of the track */
  start: number
  width: number
}

/** The whole scores the track runs between. */
export interface ScoreScale {
  min: number
  max: number
}

/** The track covers only the whole scores the data reaches, and always includes neutral,
 *  so the bars use the width: if every aspect is above neutral it runs 3 to 5, not 1 to 5
 *  with an empty left half. */
export function scoreScale(aspects: AspectResult[]): ScoreScale {
  const means = aspects.map((item) => item.mean_score).filter((mean) => mean !== null)
  if (means.length === 0) {
    return { min: MIN_SCORE, max: MAX_SCORE }
  }
  const min = Math.max(MIN_SCORE, Math.min(NEUTRAL_SCORE, Math.floor(Math.min(...means))))
  const max = Math.min(MAX_SCORE, Math.max(NEUTRAL_SCORE, Math.ceil(Math.max(...means))))
  // every average is exactly neutral: show one score either side of it
  return min === max ? { min: NEUTRAL_SCORE - 1, max: NEUTRAL_SCORE + 1 } : { min, max }
}

/** Position of a score on the track, in percent. */
export const scorePosition = (score: number, scale: ScoreScale) =>
  ((Math.min(scale.max, Math.max(scale.min, score)) - scale.min) / (scale.max - scale.min)) * 100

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
export function scoreBars(
  aspects: AspectResult[],
  scale: ScoreScale = scoreScale(aspects),
): ScoreBar[] {
  const neutral = scorePosition(NEUTRAL_SCORE, scale)
  return aspects
    .map((item) => {
      const mean = item.mean_score
      const end = mean === null ? neutral : scorePosition(mean, scale)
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
